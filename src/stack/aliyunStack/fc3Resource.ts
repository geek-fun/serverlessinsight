import { redactEnvironmentOrEmpty } from '../../common/envRedaction';
import { withLifecycleIntent, withStoredFunctionIam } from '../../common/functionDefinition';
import { definitionsDiffer, mergeManagedIntent } from '../../common/planCompare';
import { buildFc3NasConfig } from './fc3Types';
import { buildAliyunHttpTriggerConfig } from '../../common/triggerMapper';
import { createAliyunClient } from '../../common/aliyunClient';
import { OssCodeLocation } from '../../common/aliyunClient/fc3Operations';
import fs from 'node:fs';
import path from 'node:path';

import {
  getAllResources,
  getResource,
  removeResource,
  setResource,
  setSharedResource,
  getSharedResource,
  removeSharedResource,
  computeZipContentHash,
  getContext,
  buildSid,
  buildFunctionRoleName,
  buildNasAccessGroupName,
  attributesEqual,
} from '../../common';
import {
  FC3_CODE_INLINE_SIZE_LIMIT,
  RAM_ROLE_PROPAGATION_DELAY_MS,
  SI_BOOTSTRAP_BUCKET_PREFIX,
} from '../../common/constants';
import {
  Context,
  FunctionDomain,
  FunctionDomainBindingParsed,
  PartialResourceError,
  ResourceAttributes,
  ResourceInstance,
  ResourceState,
  StateFile,
  TimerTrigger,
} from '../../types';
import { translateSiCron } from '../../common/siCron';
import { readPemContent } from '../../common/certUtils';
import {
  aggregateFunctionDomainBindings,
  collectStackFunctionNames,
  functionDomainDefinitionEntry,
  mapFunctionProtocol,
  mergeDomainRoutes,
  routesEqual,
  routesReferenceStackFunctions,
  storedFunctionDomainBindings,
  storedFunctionDomainCertHash,
  toFunctionDomainRoutes,
  type AggregatedFunctionDomainBinding,
} from '../../common/functionDomainReconcile';
import { extractFc3Definition, Fc3FunctionInfo, functionToFc3Config } from './fc3Types';
import { SLS_LOGSTORE_SHARDS, SLS_LOGSTORE_TTL } from '../../common/aliyunClient/slsOperations';
import {
  canonicalSecurityGroupRule,
  parseSecurityGroupRule,
} from '../../common/aliyunClient/ecsOperations';
import { logger } from '../../common/logger';
import { unionPolicyStatements, type IamStatement } from '../../common/iamStatements';
import { buildFc3ExecutionPolicyDocument } from '../../common/aliyunClient/ramOperations';
import { lang } from '../../lang';
import { OWNERSHIP_TAG_KEY, buildOwnershipTagValue, isOwnedByStack } from '../ownershipTag';
import { isResourceAlreadyExistsError } from '../alreadyExists';
import {
  SHARED_LOG_PROJECT_KEY,
  ensureSharedSlsProject,
  ensureFunctionLogstore,
  buildSharedProjectResourceState,
  releaseSharedSlsProjectIfUnused,
} from './sharedLogProject';

type DependentInstance = {
  type: string;
  id: string;
  sid?: string;
  roleArn?: string;
  external?: boolean;
  paths?: Array<string>;
  attributes: Record<string, unknown>;
};

const FC3_DOMAIN_INSTANCE_TYPE = 'ALIYUN_FC3_CUSTOM_DOMAIN';

type Fc3CertMaterial = { certName: string; certificate: string; privateKey: string };

const RECOVERY_GET_FUNCTION_DELAY_MS = 1500;

const delay = async (ms: number): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

const TEMPLATE_REF_PATTERN = /^\$\{[^}]+\}$/;

const getTrustedServicesForFunction = (context: Context, fn: FunctionDomain): string[] => {
  const templateFunctions = context.iac?.functions ?? [];
  const templateKeys = new Set(templateFunctions.map((templateFn) => templateFn.key));
  const templateNames = new Set(templateFunctions.map((templateFn) => templateFn.name));
  const fnHasApiGateway = context.iac?.events?.some((event) =>
    event.triggers?.some((trigger) => {
      const backend = String(trigger.backend);
      if (backend === `\${functions.${fn.key}}` || backend === fn.name) {
        return true;
      }
      // External backend (issue #227): the gateway assumes this managed role as
      // its invocation identity, so bare external names still require apigateway trust.
      return (
        !TEMPLATE_REF_PATTERN.test(backend) &&
        !templateKeys.has(backend) &&
        !templateNames.has(backend)
      );
    }),
  );
  return fnHasApiGateway ? ['fc.aliyuncs.com', 'apigateway.aliyuncs.com'] : ['fc.aliyuncs.com'];
};

const FC3_LOG_ACTIONS = [
  'log:PostLogStoreLogs',
  'log:CreateLogStore',
  'log:GetLogStore',
  'log:ListShards',
  'log:GetCursorOrData',
];

const FC3_ENI_ACTIONS = [
  'ecs:CreateNetworkInterface',
  'ecs:DeleteNetworkInterface',
  'ecs:DescribeNetworkInterfaces',
  'ecs:CreateNetworkInterfacePermission',
  'ecs:DescribeNetworkInterfacePermissions',
  'ecs:DeleteNetworkInterfacePermission',
];

const buildDefaultRoleName = buildFunctionRoleName;

const buildFc3CertName = (service: string, stage: string): string =>
  `${service}-${stage}-fc3-domain`;

/** Resolves a binding's certificate to the inline PEM the FC3 API requires: a CAS reference is fetched, inline PEM is read (file path or literal). */
const resolveFc3CertMaterial = async (
  context: Context,
  client: ReturnType<typeof createAliyunClient>,
  binding: FunctionDomainBindingParsed,
): Promise<Fc3CertMaterial | undefined> => {
  if (binding.certificate_id) {
    const detail = await client.cas.getCertificate(binding.certificate_id);
    if (!detail || !detail.cert || !detail.key) {
      throw new Error(lang.__('CERT_REFERENCE_NOT_FOUND', { reference: binding.certificate_id }));
    }
    return {
      certName: buildFc3CertName(context.service, context.stage),
      certificate: detail.cert,
      privateKey: detail.key,
    };
  }
  if (binding.certificate_body && binding.certificate_private_key) {
    return {
      certName: buildFc3CertName(context.service, context.stage),
      certificate: readPemContent(binding.certificate_body),
      privateKey: readPemContent(binding.certificate_private_key),
    };
  }
  return undefined;
};

/**
 * Releases a function's routes from a cloud-side domain (issue #286): a
 * pure route subtraction — when the function was the last binding, the
 * domain itself is deleted (per-owner teardown with a live-route check).
 */
const releaseFc3DomainRoutes = async (
  client: ReturnType<typeof createAliyunClient>,
  domainName: string,
  own: { functionName: string; paths: Array<string> },
): Promise<void> => {
  const live = await client.fc3.getCustomDomain(domainName);
  if (!live) return;
  const liveRoutes = toFunctionDomainRoutes(live.routeConfig);
  const remaining = mergeDomainRoutes(liveRoutes, own, 'remove');
  if (remaining.length === 0) {
    logger.info(
      lang.__('FUNCTION_DOMAIN_ROUTE_RELEASED', { functionName: own.functionName, domainName }),
    );
    await client.fc3.deleteCustomDomain(domainName);
    logger.info(lang.__('CUSTOM_DOMAIN_DELETED', { domainName }));
    return;
  }
  if (routesEqual(liveRoutes, remaining)) return;
  logger.info(
    lang.__('REMOVING_FUNCTION_DOMAIN_ROUTES', { functionName: own.functionName, domainName }),
  );
  await client.fc3.updateCustomDomain(domainName, { routes: remaining });
};

const buildFc3DomainBindingInstance = (
  context: Context,
  binding: AggregatedFunctionDomainBinding,
  protocolString: string,
): DependentInstance => ({
  type: FC3_DOMAIN_INSTANCE_TYPE,
  id: binding.domainName,
  sid: buildSid('aliyun', 'fc3-custom-domain', context.stage, binding.domainName),
  paths: binding.paths,
  attributes: {
    protocol: protocolString,
    certificate_id: binding.representative.certificate_id ?? null,
  },
});

/**
 * Converges one domain binding: creates the domain (with state-less adoption
 * when a previous partial run already created it — ownership proven by live
 * routes referencing this stack's functions), or updates routes/protocol in
 * place. Certificates redeploy only on content change (certificate_hash in
 * state, issue #283 pattern).
 */
const applyFc3DomainBinding = async (
  context: Context,
  fn: FunctionDomain,
  existingState: ResourceState | undefined,
  client: ReturnType<typeof createAliyunClient>,
  desired: AggregatedFunctionDomainBinding,
  options?: { repairDomain?: boolean },
): Promise<DependentInstance> => {
  const protocolString = mapFunctionProtocol('aliyun', desired.representative.protocol);
  const live = await client.fc3.getCustomDomain(desired.domainName);
  const liveRoutes = toFunctionDomainRoutes(live?.routeConfig);
  const desiredRoutes = mergeDomainRoutes(
    liveRoutes,
    {
      functionName: fn.name,
      paths: desired.paths,
    },
    'apply',
  );

  const desiredCertHash =
    functionDomainDefinitionEntry(desired.representative).certificate_hash ?? undefined;
  const storedCertHash = storedFunctionDomainCertHash(
    existingState?.definition,
    desired.domainName,
  );
  const certChanged = storedCertHash !== desiredCertHash || options?.repairDomain === true;
  const certMaterial = certChanged
    ? await resolveFc3CertMaterial(context, client, desired.representative)
    : undefined;

  const converge = async (current: NonNullable<typeof live>): Promise<void> => {
    const currentRoutes = toFunctionDomainRoutes(current.routeConfig);
    const protocolChanged = current.protocol !== undefined && current.protocol !== protocolString;
    const routesChanged = !routesEqual(currentRoutes, desiredRoutes);
    if (protocolChanged || routesChanged || certMaterial) {
      logger.info(
        lang.__('UPDATING_FUNCTION_DOMAIN_ROUTES', {
          domainName: desired.domainName,
          count: String(desiredRoutes.length),
        }),
      );
      await client.fc3.updateCustomDomain(desired.domainName, {
        protocol: protocolString,
        routes: desiredRoutes,
        ...(certMaterial ? { certConfig: certMaterial } : {}),
      });
    }
  };

  if (!live) {
    const stackFunctionNames = collectStackFunctionNames(context.iac?.functions, fn.name);
    try {
      logger.info(lang.__('CREATING_CUSTOM_DOMAIN', { domainName: desired.domainName }));
      await client.fc3.createCustomDomain(
        desired.domainName,
        protocolString,
        desiredRoutes,
        certMaterial,
      );
      logger.info(lang.__('CUSTOM_DOMAIN_CREATED', { domainName: desired.domainName }));
    } catch (error) {
      if (!isResourceAlreadyExistsError(error)) throw error;
      const existing = await client.fc3.getCustomDomain(desired.domainName);
      if (
        !existing ||
        !routesReferenceStackFunctions(
          toFunctionDomainRoutes(existing.routeConfig),
          stackFunctionNames,
        )
      ) {
        throw new Error(
          lang.__('FUNCTION_DOMAIN_EXISTS_NOT_OWNED', { domainName: desired.domainName }),
          error instanceof Error ? { cause: error } : undefined,
        );
      }
      logger.info(lang.__('FUNCTION_DOMAIN_OWNED_ADOPT', { domainName: desired.domainName }));
      await converge(existing);
    }
  } else {
    await converge(live);
  }

  return buildFc3DomainBindingInstance(context, desired, protocolString);
};

/**
 * Reconciles every domain this function touches: desired bindings converge
 * the shared domain resource (routes merged with other functions' routes),
 * removed bindings are released. Returns the fresh binding instances.
 */
const reconcileFc3FunctionDomains = async (
  context: Context,
  fn: FunctionDomain,
  existingInstances: Array<DependentInstance>,
  existingState: ResourceState | undefined,
  client: ReturnType<typeof createAliyunClient>,
  options?: { repairDomain?: boolean },
): Promise<Array<DependentInstance>> => {
  const storedBindings = storedFunctionDomainBindings(
    existingInstances as Array<Record<string, unknown>>,
    FC3_DOMAIN_INSTANCE_TYPE,
  );
  const desiredBindings = aggregateFunctionDomainBindings(fn.domains);
  const touched = [...new Set([...storedBindings.keys(), ...desiredBindings.keys()])].sort();

  const instances: Array<DependentInstance> = [];
  for (const domainName of touched) {
    const desired = desiredBindings.get(domainName);
    if (desired) {
      instances.push(
        await applyFc3DomainBinding(context, fn, existingState, client, desired, options),
      );
    } else {
      await releaseFc3DomainRoutes(client, domainName, {
        functionName: fn.name,
        paths: storedBindings.get(domainName)?.paths ?? [],
      });
    }
  }
  return instances;
};

type RolePeer = { fn: FunctionDomain; logConfig?: { project: string; logstore: string } };

const collectRolePeers = (state: StateFile, context: Context, roleId: string): RolePeer[] => {
  const peers: RolePeer[] = [];
  for (const [logicalId, resourceState] of Object.entries(getAllResources(state))) {
    if (!logicalId.startsWith('functions.')) continue;
    const roleInstance = resourceState.instances?.find(
      (i) => (i as { type?: string }).type === 'ALIYUN_RAM_ROLE',
    ) as { id?: string } | undefined;
    if (roleInstance?.id !== roleId) continue;
    const fn = context.iac?.functions?.find(
      (candidate) => candidate.key === logicalId.slice('functions.'.length),
    );
    if (!fn) continue;
    const logstoreInstance = resourceState.instances?.find(
      (i) => (i as { type?: string }).type === 'ALIYUN_SLS_LOGSTORE',
    ) as { id?: string } | undefined;
    const [project, logstore] = logstoreInstance?.id?.split('/') ?? [];
    peers.push({ fn, ...(project && logstore ? { logConfig: { project, logstore } } : {}) });
  }
  return peers;
};

const unionTrustedServices = (serviceLists: string[][]): string[] => [
  ...new Set(serviceLists.flat()),
];

/**
 * Legacy shared roles serve every function that recorded them, so their trust,
 * derived policy and CUSTOM statements must be the union across those
 * functions — a single function's update would otherwise strip another
 * function's requirements.
 */
export const resolveRoleGrant = (
  context: Context,
  state: StateFile | undefined,
  fn: FunctionDomain,
  logConfig: { project: string; logstore: string } | undefined,
  roleId: string,
): {
  trustedServices: string[];
  executionStatements: IamStatement[];
  customStatements: IamStatement[] | undefined;
} => {
  const storedPeers = state ? collectRolePeers(state, context, roleId) : [];
  const currentStored = storedPeers.find((peer) => peer.fn.key === fn.key);
  const peers: RolePeer[] = currentStored
    ? [...storedPeers]
    : [{ fn, ...(logConfig ? { logConfig } : {}) }, ...storedPeers];

  const ownCustoms =
    fn.iam?.role && typeof fn.iam.role !== 'string' ? fn.iam.role.statements : undefined;
  const peerCustoms = peers
    .filter((peer) => peer.fn.key !== fn.key)
    .map((peer) =>
      peer.fn.iam?.role && typeof peer.fn.iam.role !== 'string'
        ? peer.fn.iam.role.statements
        : undefined,
    )
    .filter((statements): statements is IamStatement[] => Boolean(statements?.length));
  const sharedRole = peers.length > 1;
  const customStatements = sharedRole
    ? unionPolicyStatements([ownCustoms ?? [], ...peerCustoms])
    : ownCustoms;

  if (!sharedRole) {
    return {
      trustedServices: getTrustedServicesForFunction(context, fn),
      executionStatements: deriveFc3ExecutionStatements(fn, context, logConfig),
      customStatements,
    };
  }
  return {
    trustedServices: unionTrustedServices(
      peers.map((peer) => getTrustedServicesForFunction(context, peer.fn)),
    ),
    executionStatements: unionPolicyStatements(
      peers.map((peer) => deriveFc3ExecutionStatements(peer.fn, context, peer.logConfig)),
    ),
    customStatements,
  };
};

const buildFcFunctionArn = (context: Context, functionName: string): string | undefined =>
  context.accountId
    ? `acs:fc:${context.region}:${context.accountId}:functions/${functionName}`
    : undefined;

const isTemplateFunctionBackend = (context: Context, backend: string): boolean => {
  if (/^\$\{functions\./.test(backend)) return true;
  return (context.iac?.functions ?? []).some(
    (candidate) => candidate.key === backend || candidate.name === backend,
  );
};

/**
 * Strict invoke scope (issue #228): this role may invoke its own function plus
 * the service's external backend functions (the gateway may assume any managed
 * role as the fallback identity for external APIs). Falls back to '*' only
 * when the account Id is unknown — never wrong-permissions.
 */
const resolveFc3InvokeResources = (fn: FunctionDomain, context: Context): string[] => {
  const ownArn = buildFcFunctionArn(context, fn.name);
  if (!ownArn) return ['*'];

  const resources = new Set<string>([ownArn]);
  for (const event of context.iac?.events ?? []) {
    for (const trigger of event.triggers ?? []) {
      const backend = String(trigger.backend ?? '');
      if (!backend || isTemplateFunctionBackend(context, backend)) continue;
      const externalArn = buildFcFunctionArn(context, backend);
      if (externalArn) resources.add(externalArn);
    }
  }
  return [...resources];
};

export const deriveFc3ExecutionStatements = (
  fn: FunctionDomain,
  context: Context,
  logConfig?: { project: string; logstore: string },
): IamStatement[] => {
  const statements: IamStatement[] = [
    {
      effect: 'Allow',
      action: ['fc:InvokeFunction'],
      resource: resolveFc3InvokeResources(fn, context),
    },
    {
      effect: 'Allow',
      action: FC3_LOG_ACTIONS,
      resource:
        logConfig && context.accountId
          ? [
              `acs:log:${context.region}:${context.accountId}:project/${logConfig.project}/logstore/${logConfig.logstore}`,
            ]
          : ['*'],
    },
  ];

  if (fn.network) {
    statements.push(
      { effect: 'Allow', action: FC3_ENI_ACTIONS, resource: ['*'] },
      { effect: 'Allow', action: ['vpc:DescribeVSwitchAttributes'], resource: ['*'] },
    );
  }

  if (fn.storage?.nas && fn.storage.nas.length > 0) {
    statements.push({ effect: 'Allow', action: ['nas:*'], resource: ['*'] });
  }

  return statements;
};

const isRecoverableCreateError = (error: unknown): boolean => {
  const code =
    error && typeof error === 'object' && 'code' in error && typeof error.code === 'string'
      ? error.code.toLowerCase()
      : '';

  const message =
    error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();

  return (
    code === 'readtimeout' ||
    code === 'timeout' ||
    code === 'requesttimeout' ||
    code === 'econnreset' ||
    code === 'etimedout' ||
    message.includes('readtimeout') ||
    message.includes('timeout') ||
    message.includes('socket hang up') ||
    message.includes('econnreset') ||
    message.includes('etimedout')
  );
};

const ensureOssCodeUpload = async (
  client: ReturnType<typeof createAliyunClient>,
  codePath: string,
  codeHash: string,
  region: string,
  functionName: string,
): Promise<OssCodeLocation | undefined> => {
  const fileSize = fs.statSync(codePath).size;
  if (fileSize <= FC3_CODE_INLINE_SIZE_LIMIT) {
    return undefined;
  }

  const bucketName = `${SI_BOOTSTRAP_BUCKET_PREFIX}-${region}`;
  logger.info(
    lang.__('FC3_UPLOADING_CODE', {
      zipPath: path.basename(codePath),
      size: (fileSize / (1024 * 1024)).toFixed(1),
      bucketName,
    }),
  );

  try {
    const existingBucket = await client.oss.getBucket(bucketName);
    if (!existingBucket) {
      logger.info(lang.__('CREATING_BOOTSTRAP_BUCKET', { bucketName }));
      await client.oss.createBucket({ bucketName });
    }
  } catch {
    throw new Error(lang.__('FC3_BOOTSTRAP_BUCKET_FAILED', { bucketName }));
  }

  const ossObjectName = `fc3-code/${functionName}/${codeHash}.zip`;

  await client.oss.putFile(bucketName, ossObjectName, codePath, { multipart: true });
  logger.info(lang.__('UPLOADED_CODE_TO_OSS', { bucketName, objectName: ossObjectName }));

  return { ossBucketName: bucketName, ossObjectName };
};

const buildFc3InstanceFromProvider = (info: Fc3FunctionInfo, sid: string) => {
  return {
    type: 'ALIYUN_FC3_FUNCTION',
    sid,
    id: info.functionName ?? '',
    functionName: info.functionName ?? null,
    functionArn: info.functionArn ?? null,
    functionId: info.functionId ?? null,
    runtime: info.runtime ?? null,
    handler: info.handler ?? null,
    memorySize: info.memorySize ?? null,
    timeout: info.timeout ?? null,
    diskSize: info.diskSize ?? null,
    cpu: info.cpu ?? null,
    environment: redactEnvironmentOrEmpty(info.environmentVariables),
    vpcConfig: info.vpcConfig
      ? {
          vpcId: info.vpcConfig.vpcId ?? null,
          vSwitchIds: info.vpcConfig.vSwitchIds ?? [],
          securityGroupId: info.vpcConfig.securityGroupId ?? null,
        }
      : {},
    gpuConfig: info.gpuConfig
      ? {
          gpuMemorySize: info.gpuConfig.gpuMemorySize ?? null,
          gpuType: info.gpuConfig.gpuType ?? null,
        }
      : {},
    nasConfig: info.nasConfig
      ? {
          userId: info.nasConfig.userId ?? null,
          groupId: info.nasConfig.groupId ?? null,
          mountPoints:
            info.nasConfig.mountPoints?.map((mp) => ({
              serverAddr: mp.serverAddr ?? null,
              mountDir: mp.mountDir ?? null,
              enableTls: mp.enableTls ?? null,
            })) ?? [],
        }
      : {},
    logConfig: info.logConfig
      ? {
          project: info.logConfig.project ?? null,
          logstore: info.logConfig.logstore ?? null,
          enableRequestMetrics: info.logConfig.enableRequestMetrics ?? null,
          enableInstanceMetrics: info.logConfig.enableInstanceMetrics ?? null,
          logBeginRule: info.logConfig.logBeginRule ?? null,
        }
      : {},
    customContainerConfig: info.customContainerConfig
      ? {
          image: info.customContainerConfig.image ?? null,
          entrypoint: info.customContainerConfig.entrypoint ?? [],
          command: info.customContainerConfig.command ?? [],
          port: info.customContainerConfig.port ?? null,
          accelerationType: info.customContainerConfig.accelerationType ?? null,
        }
      : {},
    description: info.description ?? null,
    internetAccess: info.internetAccess ?? null,
    role: info.role ?? null,
    codeChecksum: info.codeChecksum ?? null,
    codeSize: info.codeSize ?? null,
    createdTime: info.createdTime ?? null,
    lastModifiedTime: info.lastModifiedTime ?? null,
    state: info.state ?? null,
    stateReason: info.stateReason ?? null,
    stateReasonCode: info.stateReasonCode ?? null,
    lastUpdateStatus: info.lastUpdateStatus ?? null,
    lastUpdateStatusReason: info.lastUpdateStatusReason ?? null,
    lastUpdateStatusReasonCode: info.lastUpdateStatusReasonCode ?? null,
    tags: info.tags?.map((tag) => ({
      key: tag.Key ?? null,
      value: tag.Value ?? null,
    })),
  };
};

const buildHttpTriggerConfig = buildAliyunHttpTriggerConfig;

const TIMER_TRIGGER_INSTANCE_TYPE = 'ALIYUN_FC3_TIMER_TRIGGER';

type Fc3TimerTriggerConfig = {
  payload: string;
  cronExpression: string;
  enable: boolean;
  description?: string;
};

/** FC3 timer dialect: 6-field cron (UTC+8), payload passthrough, enable flag. */
const buildFc3TimerTriggerConfig = (timer: TimerTrigger): Fc3TimerTriggerConfig => ({
  payload: timer.payload ?? '',
  cronExpression: translateSiCron(timer.cron, 'aliyun'),
  enable: timer.enable,
  ...(timer.description !== undefined ? { description: timer.description } : {}),
});

const normalizeLiveTimerConfig = (
  config: Record<string, unknown> | undefined,
  description: string | undefined,
): Fc3TimerTriggerConfig => ({
  payload: typeof config?.payload === 'string' ? config.payload : '',
  cronExpression: typeof config?.cronExpression === 'string' ? config.cronExpression : '',
  enable: config?.enable === true || config?.enable === 'true',
  ...(description ? { description } : {}),
});

const timerConfigFromAttributes = (
  attrs: Record<string, unknown>,
): Fc3TimerTriggerConfig | null => {
  const cron = typeof attrs.cron === 'string' ? attrs.cron : undefined;
  if (!cron) {
    return null;
  }
  try {
    return {
      payload: typeof attrs.payload === 'string' ? attrs.payload : '',
      cronExpression: translateSiCron(cron, 'aliyun'),
      enable: attrs.enable !== false,
      ...(typeof attrs.description === 'string' ? { description: attrs.description } : {}),
    };
  } catch {
    return null;
  }
};

const buildTimerTriggerAttributes = (timer: TimerTrigger): Record<string, unknown> => ({
  cron: timer.cron,
  ...(timer.payload !== undefined ? { payload: timer.payload } : {}),
  enable: timer.enable,
  ...(timer.description !== undefined ? { description: timer.description } : {}),
});

const buildTimerTriggerInstance = (
  context: Context,
  fn: FunctionDomain,
  timer: TimerTrigger,
): DependentInstance => ({
  type: TIMER_TRIGGER_INSTANCE_TYPE,
  id: timer.name,
  sid: buildSid('aliyun', 'fc3-timer-trigger', context.stage, `${fn.name}.${timer.name}`),
  attributes: buildTimerTriggerAttributes(timer),
});

const isTriggerNotFound = (error: unknown): boolean =>
  (error as { code?: string })?.code === 'TriggerNotFound';

/**
 * Reconcile the function's timer triggers against the provider (issue #258).
 *
 * The live trigger list is the reconcile baseline, so cloud-side edits
 * (console cron change, manual delete, extra triggers) converge on every
 * deploy — not just when local state disagrees. When the probe fails the
 * state-recorded instances take over as the baseline. Name is the drift key:
 * si-cron stays the stored form and is translated only at the edge.
 */
const reconcileFc3TimerTriggers = async (
  context: Context,
  fn: FunctionDomain,
  previousInstances: Array<DependentInstance>,
  client: ReturnType<typeof createAliyunClient>,
): Promise<Array<DependentInstance>> => {
  const desiredTimers = fn.triggers?.timer ?? [];
  const previousTimers = previousInstances.filter((i) => i.type === TIMER_TRIGGER_INSTANCE_TYPE);

  if (desiredTimers.length === 0 && previousTimers.length === 0) {
    return [];
  }

  let liveTimers: Array<{ name: string; config: Fc3TimerTriggerConfig }> = [];
  let liveAvailable = true;
  try {
    liveTimers = (await client.fc3.listTriggers(fn.name))
      .filter((trigger) => trigger.triggerType === 'timer' && trigger.triggerName)
      .map((trigger) => ({
        name: trigger.triggerName as string,
        config: normalizeLiveTimerConfig(
          (trigger.triggerConfig ?? {}) as Record<string, unknown>,
          trigger.description || undefined,
        ),
      }));
  } catch (error) {
    liveAvailable = false;
    logger.warn(
      lang.__('PLAN_TIMER_TRIGGER_PROBE_FAILED', { functionName: fn.name, error: String(error) }),
    );
  }

  const baseline = liveAvailable
    ? liveTimers
    : previousTimers.flatMap((instance) => {
        const config = timerConfigFromAttributes(instance.attributes ?? {});
        return config ? [{ name: instance.id, config }] : [];
      });

  const resultingInstances: Array<DependentInstance> = [];
  for (const timer of desiredTimers) {
    const desiredConfig = buildFc3TimerTriggerConfig(timer);
    const live = baseline.find((entry) => entry.name === timer.name);

    if (!live) {
      logger.info(
        lang.__('CREATING_TIMER_TRIGGER', { triggerName: timer.name, functionName: fn.name }),
      );
    } else if (!attributesEqual(live.config, desiredConfig)) {
      logger.info(
        lang.__('UPDATING_TIMER_TRIGGER', { triggerName: timer.name, functionName: fn.name }),
      );
      try {
        await client.fc3.deleteTrigger(fn.name, timer.name);
      } catch (error) {
        if (!isTriggerNotFound(error)) throw error;
      }
    } else {
      resultingInstances.push(buildTimerTriggerInstance(context, fn, timer));
      continue;
    }

    try {
      await client.fc3.createTrigger(
        fn.name,
        timer.name,
        'timer',
        desiredConfig,
        undefined,
        timer.description,
      );
    } catch (error) {
      // a leftover trigger from an adopted function may already carry the name
      if (!isResourceAlreadyExistsError(error)) throw error;
      logger.warn(
        lang.__('TIMER_TRIGGER_ALREADY_ATTACHED', {
          triggerName: timer.name,
          functionName: fn.name,
        }),
      );
    }
    logger.info(
      lang.__('TIMER_TRIGGER_CREATED', { triggerName: timer.name, functionName: fn.name }),
    );
    resultingInstances.push(buildTimerTriggerInstance(context, fn, timer));
  }

  const desiredNames = new Set(desiredTimers.map((timer) => timer.name));
  for (const stale of baseline.filter((entry) => !desiredNames.has(entry.name))) {
    logger.info(
      lang.__('DELETING_TIMER_TRIGGER', { triggerName: stale.name, functionName: fn.name }),
    );
    try {
      await client.fc3.deleteTrigger(fn.name, stale.name);
      logger.info(lang.__('TIMER_TRIGGER_DELETED', { triggerName: stale.name }));
    } catch (error) {
      if (!isTriggerNotFound(error)) throw error;
      logger.warn(lang.__('TIMER_TRIGGER_NOT_FOUND', { triggerName: stale.name }));
    }
  }

  return resultingInstances;
};

const createDependentResources = async (
  context: Context,
  fn: FunctionDomain,
  serviceName: string,
  existingInstances: Array<DependentInstance> = [],
  state?: StateFile,
  options?: { skipRole?: boolean },
): Promise<{
  logConfig?: { project: string; logstore: string };
  role?: { roleName: string; arn: string };
  securityGroup?: { securityGroupId: string };
  nasConfig?: {
    mountPoints: Array<{
      serverAddr: string;
      mountDir: string;
      fileSystemId: string;
      mountTargetDomain: string;
      accessGroupName: string;
    }>;
  };
  sharedProject?: ResourceState;
  instances: Array<DependentInstance>;
}> => {
  const client = createAliyunClient(context);
  const instances: Array<DependentInstance> = [];
  let logConfig: { project: string; logstore: string } | undefined;
  let sharedProject: ResourceState | undefined;
  let securityGroup: { securityGroupId: string } | undefined;
  let nasConfig:
    | {
        mountPoints: Array<{
          serverAddr: string;
          mountDir: string;
          fileSystemId: string;
          mountTargetDomain: string;
          accessGroupName: string;
        }>;
      }
    | undefined;

  const hasSlsProject = existingInstances.some((i) => i.type === 'ALIYUN_SLS_PROJECT');
  const hasRamRole = existingInstances.some((i) => i.type === 'ALIYUN_RAM_ROLE');
  const hasSecurityGroup = existingInstances.some((i) => i.type === 'ALIYUN_ECS_SECURITY_GROUP');
  const hasNasResources = existingInstances.some((i) => i.type === 'ALIYUN_NAS_FILE_SYSTEM');
  // Callers that reconcile the role themselves (updateResource) opt out so the
  // helper neither re-creates a just-repaired role nor rewrites the execution
  // policy from a grant derived without the caller's logConfig.
  const skipRole = options?.skipRole === true;

  if (fn.log) {
    if (hasSlsProject) {
      const slsProjectInstance = existingInstances.find((i) => i.type === 'ALIYUN_SLS_PROJECT');
      const slsLogstoreInstance = existingInstances.find((i) => i.type === 'ALIYUN_SLS_LOGSTORE');
      if (slsProjectInstance && slsLogstoreInstance) {
        const [projectName, logstoreName] = slsLogstoreInstance.id.split('/');
        logConfig = { project: projectName, logstore: logstoreName };
        instances.push(...existingInstances.filter((i) => i.type.startsWith('ALIYUN_SLS_')));
      }
    } else {
      const shared = await ensureSharedSlsProject(context, client, state);
      const logstore = await ensureFunctionLogstore(context, client, shared.projectName, fn.key);
      instances.push({
        type: 'ALIYUN_SLS_LOGSTORE',
        id: `${shared.projectName}/${logstore.logstoreName}`,
        attributes: { logstoreName: logstore.logstoreName },
      });
      instances.push({
        type: 'ALIYUN_SLS_INDEX',
        id: `${shared.projectName}/${logstore.logstoreName}/index`,
        attributes: { projectName: shared.projectName, logstoreName: logstore.logstoreName },
      });

      logConfig = { project: shared.projectName, logstore: logstore.logstoreName };
      sharedProject = buildSharedProjectResourceState(context, shared);
    }
  }

  const iamConfig = fn.iam?.role;
  const managedPolicies =
    iamConfig && typeof iamConfig !== 'string' ? iamConfig.managed_policies : undefined;
  const customRoleName = iamConfig && typeof iamConfig !== 'string' ? iamConfig.name : undefined;
  const defaultRoleName = buildDefaultRoleName(serviceName, context.stage, context.region, fn.key);

  const isExternalRole = typeof iamConfig === 'string';

  if (isExternalRole && !skipRole) {
    // External role - use ARN directly, skip creation and management
    instances.push({
      type: 'ALIYUN_RAM_ROLE',
      id: iamConfig,
      roleArn: iamConfig,
      external: true,
      attributes: {} as Record<string, unknown>,
    });
  } else if (!skipRole && hasRamRole) {
    const ramRoleInstance = existingInstances.find((i) => i.type === 'ALIYUN_RAM_ROLE');
    if (ramRoleInstance) {
      const cloudRole = await client.ram.getRole(ramRoleInstance.id);
      if (!cloudRole) {
        // Issue #234: recorded instance but provider role gone — rebuild with
        // peer-union grants instead of failing on the trust-policy update.
        logger.warn(lang.__('RAM_ROLE_MISSING_RECREATE', { roleName: ramRoleInstance.id }));
        const roleGrant = resolveRoleGrant(context, state, fn, logConfig, ramRoleInstance.id);
        const ramRole = await client.ram.createRole(
          ramRoleInstance.id,
          roleGrant.trustedServices,
          undefined,
          roleGrant.customStatements,
          managedPolicies,
          roleGrant.executionStatements,
        );
        instances.push({
          type: 'ALIYUN_RAM_ROLE',
          id: ramRoleInstance.id,
          roleArn: ramRole.arn,
          attributes: { ...ramRole },
        });
        await delay(RAM_ROLE_PROPAGATION_DELAY_MS);
      } else {
        instances.push(ramRoleInstance);
        const roleGrant = resolveRoleGrant(context, state, fn, logConfig, ramRoleInstance.id);
        await client.ram.updateRoleTrustPolicy(ramRoleInstance.id, roleGrant.trustedServices);
        await client.ram.updateExecutionPolicyDocument(
          ramRoleInstance.id,
          buildFc3ExecutionPolicyDocument(
            roleGrant.executionStatements,
            roleGrant.customStatements,
          ),
        );
        if (managedPolicies?.length) {
          await client.ram.attachManagedPolicies(ramRoleInstance.id, managedPolicies);
        }
      }
    }
  } else if (!skipRole) {
    const roleName = customRoleName ?? defaultRoleName;
    const roleGrant = resolveRoleGrant(context, state, fn, logConfig, roleName);
    logger.info(lang.__('CREATING_RAM_ROLE', { roleName }));
    const ramRole = await client.ram.createRole(
      roleName,
      roleGrant.trustedServices,
      undefined,
      roleGrant.customStatements,
      managedPolicies,
      roleGrant.executionStatements,
    );
    instances.push({
      type: 'ALIYUN_RAM_ROLE',
      id: roleName,
      roleArn: ramRole.arn,
      attributes: { ...ramRole },
    });
    await delay(RAM_ROLE_PROPAGATION_DELAY_MS);
  }

  const ramRoleInstance = instances.find((i) => i.type === 'ALIYUN_RAM_ROLE');
  let role: { roleName: string; arn: string } | undefined;
  if (isExternalRole) {
    role = { roleName: '', arn: iamConfig };
  } else if (!skipRole) {
    role = {
      roleName: customRoleName ?? defaultRoleName,
      arn:
        ramRoleInstance?.roleArn ??
        `acs:ram::${context.accountId}:role/${customRoleName ?? defaultRoleName}`,
    };
  }

  if (fn.network) {
    if (hasSecurityGroup) {
      const sgInstance = existingInstances.find((i) => i.type === 'ALIYUN_ECS_SECURITY_GROUP');
      if (sgInstance) {
        instances.push(sgInstance);
        securityGroup = { securityGroupId: sgInstance.id };
      }
    } else {
      const sgName = fn.network.security_group.name;
      logger.info(lang.__('CREATING_SECURITY_GROUP', { sgName }));
      const sg = await client.ecs.createSecurityGroup(
        sgName,
        fn.network.vpc_id,
        fn.network.security_group.ingress,
        fn.network.security_group.egress,
      );
      instances.push({
        type: 'ALIYUN_ECS_SECURITY_GROUP',
        id: sg.securityGroupId,
        attributes: { ...sg },
      });
      securityGroup = { securityGroupId: sg.securityGroupId };
    }
  }

  if (fn.storage?.nas && fn.storage.nas.length > 0 && fn.network) {
    if (hasNasResources) {
      const nasInstances = existingInstances.filter((i) => i.type.startsWith('ALIYUN_NAS_'));
      instances.push(...nasInstances);
      const mountTargetInstances = nasInstances.filter((i) => i.type === 'ALIYUN_NAS_MOUNT_TARGET');
      const nasStorageItems = fn.storage.nas;
      if (mountTargetInstances.length > 0) {
        nasConfig = {
          mountPoints: mountTargetInstances.map((mt, idx) => {
            const [fileSystemId, mountTargetDomain] = mt.id.split('/');
            return {
              serverAddr: `${mountTargetDomain}:/`,
              mountDir: nasStorageItems[idx]?.mount_path ?? '/mnt/nas',
              fileSystemId,
              mountTargetDomain,
              accessGroupName: (mt.attributes?.accessGroupName as string) ?? '',
            };
          }),
        };
      }
    } else {
      const mountPoints: Array<{
        serverAddr: string;
        mountDir: string;
        fileSystemId: string;
        mountTargetDomain: string;
        accessGroupName: string;
      }> = [];

      for (const nasItem of fn.storage.nas) {
        const accessGroupName = buildNasAccessGroupName(fn.name, context.stage, nasItem.mount_path);

        logger.info(lang.__('CREATING_NAS_ACCESS_GROUP', { accessGroupName }));
        const accessGroup = await client.nas.createAccessGroup(accessGroupName);

        logger.info(lang.__('CREATING_NAS_ACCESS_RULE', { accessGroupName }));
        const accessRule = await client.nas.createAccessRule(accessGroupName, '10.0.0.0/8');

        instances.push({
          type: 'ALIYUN_NAS_ACCESS_GROUP',
          id: accessGroupName,
          attributes: { ...accessGroup, accessRules: [accessRule] },
        });

        logger.info(lang.__('CREATING_NAS_FILE_SYSTEM', { name: fn.name }));
        const fileSystem = await client.nas.createFileSystem(nasItem.storage_class, fn.name);
        instances.push({
          type: 'ALIYUN_NAS_FILE_SYSTEM',
          id: fileSystem.fileSystemId,
          attributes: { ...fileSystem },
        });

        logger.info(
          lang.__('CREATING_NAS_MOUNT_TARGET', { fileSystemId: fileSystem.fileSystemId }),
        );
        const mountTarget = await client.nas.createMountTarget(
          fileSystem.fileSystemId,
          accessGroupName,
          fn.network.vpc_id,
          fn.network.subnet_ids[0],
        );
        instances.push({
          type: 'ALIYUN_NAS_MOUNT_TARGET',
          id: `${fileSystem.fileSystemId}/${mountTarget.mountTargetDomain}`,
          attributes: { ...mountTarget, accessGroupName },
        });

        mountPoints.push({
          serverAddr: `${mountTarget.mountTargetDomain}:/`,
          mountDir: nasItem.mount_path,
          fileSystemId: fileSystem.fileSystemId,
          mountTargetDomain: mountTarget.mountTargetDomain,
          accessGroupName,
        });
      }

      nasConfig = { mountPoints };
    }
  }

  return {
    logConfig,
    role,
    securityGroup,
    nasConfig,
    sharedProject,
    instances,
  };
};

const deleteDependentResources = async (
  context: Context,
  instances: Array<{
    type: string;
    id: string;
    attributes: Record<string, unknown>;
  }>,
): Promise<void> => {
  const client = createAliyunClient(context);

  for (const instance of [...instances].reverse()) {
    switch (instance.type) {
      case 'ALIYUN_NAS_MOUNT_TARGET': {
        const [fileSystemId, mountTargetDomain] = instance.id.split('/');
        logger.info(lang.__('DELETING_NAS_MOUNT_TARGET', { id: instance.id }));
        await client.nas.deleteMountTarget(fileSystemId, mountTargetDomain);
        break;
      }
      case 'ALIYUN_NAS_FILE_SYSTEM':
        logger.info(lang.__('DELETING_NAS_FILE_SYSTEM', { id: instance.id }));
        await client.nas.deleteFileSystem(instance.id);
        break;
      case 'ALIYUN_NAS_ACCESS_GROUP':
        logger.info(lang.__('DELETING_NAS_ACCESS_GROUP', { id: instance.id }));
        await client.nas.deleteAccessGroup(instance.id);
        break;
      case 'ALIYUN_ECS_SECURITY_GROUP':
        logger.info(lang.__('DELETING_SECURITY_GROUP', { id: instance.id }));
        await client.ecs.deleteSecurityGroup(instance.id);
        break;
      case 'ALIYUN_RAM_ROLE': {
        const ramInstance = instance as unknown as {
          external?: boolean;
          managedPolicies?: string[];
        };
        if (ramInstance.external) break; // Skip external roles
        const managedPolicies = ramInstance.managedPolicies;
        logger.info(lang.__('DELETING_RAM_ROLE', { id: instance.id }));
        await client.ram.deleteRole(instance.id, managedPolicies);
        break;
      }
      case 'ALIYUN_SLS_INDEX': {
        const [projectName, logstoreName] = instance.id.split('/');
        logger.info(lang.__('DELETING_SLS_INDEX', { id: instance.id }));
        await client.sls.deleteIndex(projectName, logstoreName);
        break;
      }
      case 'ALIYUN_SLS_LOGSTORE': {
        const [projectName, logstoreName] = instance.id.split('/');
        logger.info(lang.__('DELETING_SLS_LOGSTORE', { id: instance.id }));
        await client.sls.deleteLogstore(projectName, logstoreName);
        break;
      }
      case 'ALIYUN_SLS_PROJECT':
        // Shared/legacy SLS projects are never deleted at resource level — the
        // destroyer releases the shared project once unused (legacy orphans are
        // manual cleanup, see issue #214).
        break;
      case 'ALIYUN_FC3_HTTP_TRIGGER':
        // HTTP trigger deletion requires functionName which is not available here.
        // It is handled directly in deleteResource before calling this function.
        logger.warn(lang.__('FC3_HTTP_TRIGGER_DEPENDENT_CLEANUP', { triggerName: instance.id }));
        break;
      case 'ALIYUN_FC3_CUSTOM_DOMAIN':
        logger.info(lang.__('DELETING_CUSTOM_DOMAIN', { domainName: instance.id }));
        await client.fc3.deleteCustomDomain(instance.id);
        break;
      default:
        logger.warn(lang.__('UNKNOWN_RESOURCE_TYPE', { type: instance.type }));
    }
  }
};

export const createResource = async (
  context: Context,
  fn: FunctionDomain,
  state: StateFile,
): Promise<StateFile> => {
  const ctx = getContext();
  const serviceName = `${ctx.app}-${ctx.service}`;
  const logicalId = `functions.${fn.key}`;

  const existingResourceState = getResource(state, logicalId);
  const client = createAliyunClient(context);
  const isTainted = existingResourceState?.status === 'tainted';
  const existingFunctionOnRetry = isTainted ? await client.fc3.getFunction(fn.name) : null;

  // Stage the archive before creating dependents. Only a request sent to FC3
  // can be reconciled as a potentially successful create after a timeout.
  const codePath = fn.code?.path;
  const codeHash = codePath ? await computeZipContentHash(codePath) : null;
  const ossCode =
    !existingFunctionOnRetry && codePath && codeHash
      ? await ensureOssCodeUpload(client, codePath, codeHash, context.region, fn.name)
      : undefined;

  const existingDependentInstances = (existingResourceState?.instances ?? []).filter(
    (i) => (i as DependentInstance).type !== 'ALIYUN_FC3_FUNCTION',
  ) as Array<DependentInstance>;

  const dependentResources = await createDependentResources(
    context,
    fn,
    serviceName,
    existingDependentInstances,
    state,
  );

  const stateWithSharedProject = dependentResources.sharedProject
    ? setSharedResource(
        state,
        context.stage,
        SHARED_LOG_PROJECT_KEY,
        dependentResources.sharedProject,
      )
    : state;

  let config = functionToFc3Config(fn);
  config = {
    ...config,
    tags: [{ key: OWNERSHIP_TAG_KEY, value: buildOwnershipTagValue(context, logicalId) }],
  };

  if (dependentResources.logConfig) {
    config = {
      ...config,
      logConfig: {
        project: dependentResources.logConfig.project,
        logstore: dependentResources.logConfig.logstore,
        enableRequestMetrics: true,
        enableInstanceMetrics: true,
      },
    };
  }

  if (dependentResources.role) {
    config = {
      ...config,
      role: dependentResources.role.arn,
    };
  }

  if (dependentResources.securityGroup && fn.network) {
    config = {
      ...config,
      vpcConfig: {
        vpcId: fn.network.vpc_id,
        vSwitchIds: fn.network.subnet_ids,
        securityGroupId: dependentResources.securityGroup.securityGroupId,
      },
    };
  }

  if (dependentResources.nasConfig) {
    config = {
      ...config,
      nasConfig: buildFc3NasConfig(
        dependentResources.nasConfig.mountPoints.map((mp) => ({
          serverAddr: mp.serverAddr,
          mountDir: mp.mountDir,
        })),
      ),
    };
  }

  const baseDefinition = extractFc3Definition(config, codeHash, fn);
  const definition = fn.iam ? { ...baseDefinition, iam: fn.iam } : baseDefinition;

  const dependentInstances = dependentResources.instances.map((dep) => ({
    sid:
      dep.sid ??
      buildSid('aliyun', dep.type.replace('ALIYUN_', '').toLowerCase(), context.stage, dep.id),
    id: dep.id,
    type: dep.type,
    ...(dep.roleArn ? { roleArn: dep.roleArn } : {}),
    ...(dep.external ? { external: dep.external } : {}),
    ...dep.attributes,
  }));

  const taintedResourceState: ResourceState = {
    mode: 'managed',
    region: context.region,
    definition,
    instances: dependentInstances,
    lastUpdated: new Date().toISOString(),
    status: 'tainted',
  };

  let stateAfterDependents = setResource(stateWithSharedProject, logicalId, taintedResourceState);

  if (existingFunctionOnRetry) {
    logger.info(
      lang.__('TAINTED_RECOVERY_SKIP_CREATE', { resourceType: 'Function', resourceName: fn.name }),
    );
  }

  try {
    if (!existingFunctionOnRetry) {
      await client.fc3.createFunction(config, codePath, ossCode);
    }
  } catch (error) {
    if (isRecoverableCreateError(error)) {
      logger.warn(
        lang.__('FC3_CREATE_RECOVERABLE_RECONCILE', {
          functionName: fn.name,
          error: String(error),
        }),
      );

      const functionAfterError = await client.fc3.getFunction(fn.name);
      if (functionAfterError) {
        if (functionAfterError.state === 'Failed') {
          throw new PartialResourceError(
            stateAfterDependents,
            new Error(
              lang.__('FC3_FAILED_AFTER_CREATE', {
                functionName: fn.name,
                reason: functionAfterError.stateReason ?? 'unknown',
              }),
            ),
          );
        }
        logger.info(lang.__('FC3_FOUND_AFTER_CREATE_RECONCILE', { functionName: fn.name }));
      } else {
        await delay(RECOVERY_GET_FUNCTION_DELAY_MS);
        const functionAfterDelay = await client.fc3.getFunction(fn.name);
        if (functionAfterDelay) {
          if (functionAfterDelay.state === 'Failed') {
            throw new PartialResourceError(
              stateAfterDependents,
              new Error(
                lang.__('FC3_FAILED_AFTER_CREATE', {
                  functionName: fn.name,
                  reason: functionAfterDelay.stateReason ?? 'unknown',
                }),
              ),
            );
          }
          logger.info(lang.__('FC3_FOUND_AFTER_DELAYED_RECONCILE', { functionName: fn.name }));
        } else {
          throw new PartialResourceError(
            stateAfterDependents,
            error instanceof Error ? error : new Error(String(error)),
          );
        }
      }
    } else if (isResourceAlreadyExistsError(error, ['FunctionAlreadyExists'])) {
      // Idempotent adoption: the function already exists in the provider.
      // Adopt it ONLY if it carries our ownership tag (proves a previous run
      // of THIS stack created it — e.g. state was reset). An untagged
      // same-named function may belong to another project, so it must fail
      // loudly rather than silently taking it over (destroy would then remove
      // a resource that was never ours).
      const probe = await client.fc3.getFunction(fn.name);
      if (probe && isOwnedByStack(context, logicalId, probe.tags)) {
        logger.info(
          lang.__('RESOURCE_OWNERSHIP_TAG_ADOPT', {
            resourceType: 'Function',
            name: fn.name,
            tag: OWNERSHIP_TAG_KEY,
          }),
        );
      } else {
        throw new PartialResourceError(
          stateAfterDependents,
          new Error(
            lang.__('RESOURCE_EXISTS_NOT_OWNED_ADOPT', {
              resourceType: 'Function',
              resourceName: fn.name,
              tagKey: OWNERSHIP_TAG_KEY,
            }),
          ),
        );
      }
    } else {
      throw new PartialResourceError(
        stateAfterDependents,
        error instanceof Error ? error : new Error(String(error)),
      );
    }
  }

  let functionInfo: Fc3FunctionInfo | null;
  try {
    functionInfo = await client.fc3.getFunction(fn.name);
  } catch (error) {
    throw new PartialResourceError(
      stateAfterDependents,
      error instanceof Error ? error : new Error(String(error)),
    );
  }
  if (!functionInfo) {
    throw new PartialResourceError(
      stateAfterDependents,
      new Error(lang.__('REFRESH_STATE_FUNCTION', { name: fn.name })),
    );
  }
  if (functionInfo.state === 'Failed') {
    throw new PartialResourceError(
      stateAfterDependents,
      new Error(
        lang.__('FC3_FUNCTION_FAILED_STATE', {
          functionName: fn.name,
          reason: functionInfo.stateReason ?? 'unknown',
        }),
      ),
    );
  }

  const sid = buildSid('aliyun', 'fc3', context.stage, fn.name);

  const fcInstance = buildFc3InstanceFromProvider(functionInfo, sid);

  const lifecycleInstances: Array<DependentInstance> = [];
  try {
    if (fn.triggers?.http) {
      const triggerConfig = buildHttpTriggerConfig(fn.triggers.http);

      logger.info(
        lang.__('CREATING_HTTP_TRIGGER', { triggerName: 'http-trigger', functionName: fn.name }),
      );
      await client.fc3.createTrigger(fn.name, 'http-trigger', 'http', triggerConfig);
      logger.info(
        lang.__('HTTP_TRIGGER_CREATED', { triggerName: 'http-trigger', functionName: fn.name }),
      );

      lifecycleInstances.push({
        type: 'ALIYUN_FC3_HTTP_TRIGGER',
        id: 'http-trigger',
        sid: buildSid('aliyun', 'fc3-http-trigger', context.stage, fn.name),
        attributes: { ...triggerConfig } as unknown as Record<string, unknown>,
      });
    }

    lifecycleInstances.push(...(await reconcileFc3TimerTriggers(context, fn, [], client)));

    // Snapshot trigger/timer progress before domain ops so a domain failure
    // doesn't lose the just-created trigger on retry.
    if (lifecycleInstances.length > 0) {
      stateAfterDependents = setResource(stateAfterDependents, logicalId, {
        ...taintedResourceState,
        instances: [
          fcInstance,
          ...lifecycleInstances,
          ...dependentInstances,
        ] as Array<ResourceInstance>,
      });
    }

    lifecycleInstances.push(
      ...(await reconcileFc3FunctionDomains(
        context,
        fn,
        existingDependentInstances,
        existingResourceState,
        client,
      )),
    );
  } catch (error) {
    throw new PartialResourceError(
      stateAfterDependents,
      error instanceof Error ? error : new Error(String(error)),
    );
  }

  const resourceState: ResourceState = {
    mode: 'managed',
    region: context.region,
    definition,
    // DependentInstance's optional sid is always filled by construction here —
    // widened to ResourceInstance at the state boundary
    instances: [
      fcInstance,
      ...lifecycleInstances,
      ...dependentInstances,
    ] as Array<ResourceInstance>,
    lastUpdated: new Date().toISOString(),
    status: 'ready',
  };

  return setResource(stateAfterDependents, logicalId, resourceState);
};

export const readResource = async (context: Context, functionName: string) => {
  const client = createAliyunClient(context);
  return await client.fc3.getFunction(functionName);
};

/** Rewrite mount-target instance ids recorded before the M4 repair recreated
 * their targets, so the returned state (and later destroy) tracks the live
 * domains. */
const withRecreatedMountTargets = <T extends { type: string; id: string }>(
  instances: Array<T>,
  recreated: Record<string, string>,
): Array<T> =>
  instances.map((instance) => {
    if (instance.type !== 'ALIYUN_NAS_MOUNT_TARGET') {
      return instance;
    }
    const fileSystemId = instance.id.split('/')[0];
    const liveDomain = recreated[fileSystemId];
    return liveDomain ? { ...instance, id: `${fileSystemId}/${liveDomain}` } : instance;
  });

export const updateResource = async (
  context: Context,
  providedFn: FunctionDomain,
  state: StateFile,
  options?: { force?: boolean; repairHttp?: boolean; repairDomain?: boolean },
): Promise<StateFile> => {
  const ctx = getContext();
  const serviceName = `${ctx.app}-${ctx.service}`;
  const logicalId = `functions.${providedFn.key}`;

  const existingState = getResource(state, logicalId);
  const fn = withStoredFunctionIam(providedFn, existingState?.definition);
  const existingInstances = (existingState?.instances ?? []) as Array<DependentInstance>;

  const hasSlsResources = existingInstances.some(
    (i) =>
      i.type === 'ALIYUN_SLS_PROJECT' ||
      i.type === 'ALIYUN_SLS_LOGSTORE' ||
      i.type === 'ALIYUN_SLS_INDEX',
  );
  const hasSecurityGroup = existingInstances.some((i) => i.type === 'ALIYUN_ECS_SECURITY_GROUP');
  const hasNasResources = existingInstances.some((i) => i.type === 'ALIYUN_NAS_FILE_SYSTEM');

  const client = createAliyunClient(context);
  const codePath = fn.code?.path;
  const desiredCodeHash = codePath ? await computeZipContentHash(codePath) : null;
  const codeChanged =
    desiredCodeHash !== null && existingState?.definition?.codeHash !== desiredCodeHash;
  const ossCode =
    codeChanged && codePath
      ? await ensureOssCodeUpload(client, codePath, desiredCodeHash, context.region, fn.name)
      : undefined;

  const newDependentInstances: Array<DependentInstance> = [];
  let logConfig: { project: string; logstore: string } | undefined;
  let sharedProjectState: ResourceState | undefined;
  let role: { roleName: string; arn: string } | undefined;
  let securityGroup: { securityGroupId: string } | undefined;
  let nasConfig:
    | {
        mountPoints: Array<{
          serverAddr: string;
          mountDir: string;
        }>;
      }
    | undefined;

  // File system id -> live mount target domain, captured by the M4 nested
  // repair below; applied to the function config and the returned state so
  // both track the target that actually exists after recreation.
  const recreatedMountTargets: Record<string, string> = {};

  // SLS dependent-instance types to drop from the resulting state when
  // function logging is disabled (true -> false).
  const droppedSlsDependentTypes: Array<string> = [];
  // Set when the shared project is released (deleted or gone) so its stale
  // shared-state entry is removed from the returned state.
  let releasedSharedProject = false;

  if (fn.log && !hasSlsResources) {
    const deps = await createDependentResources(
      context,
      { ...fn, network: undefined, storage: { ...fn.storage, nas: undefined } },
      serviceName,
      undefined,
      state,
      { skipRole: true },
    );
    logConfig = deps.logConfig;
    newDependentInstances.push(...deps.instances.filter((i) => i.type.startsWith('ALIYUN_SLS_')));
    if (deps.sharedProject) {
      sharedProjectState = deps.sharedProject;
    }
  } else if (hasSlsResources) {
    const slsLogstoreInstance = existingInstances.find((i) => i.type === 'ALIYUN_SLS_LOGSTORE');
    if (fn.log !== false) {
      if (slsLogstoreInstance) {
        const [projectName, logstoreName] = slsLogstoreInstance.id.split('/');
        logConfig = { project: projectName, logstore: logstoreName };

        // Issue #234 M1: nested repair — only on a drifted plan item (force):
        // reconcile logstore ttl/shards and index presence against what si
        // creates. Shard deficits are repaired upward; Aliyun cannot shrink.
        if (options?.force) {
          // Nested repair is best-effort: a transient read/write failure here
          // must not fail the function update itself (SLS ReadTimeout in prod).
          try {
            const liveLogstore = await client.sls.getLogstore(projectName, logstoreName);
            if (!liveLogstore) {
              logger.warn(lang.__('NESTED_LOGSTORE_RECREATED', { logstoreName }));
              await client.sls.createLogstore(projectName, logstoreName);
            } else if (
              liveLogstore.ttl !== SLS_LOGSTORE_TTL ||
              (liveLogstore.shardCount ?? 0) < SLS_LOGSTORE_SHARDS
            ) {
              await client.sls.updateLogstore(
                projectName,
                logstoreName,
                SLS_LOGSTORE_TTL,
                Math.max(liveLogstore.shardCount ?? 0, SLS_LOGSTORE_SHARDS),
              );
              logger.info(lang.__('NESTED_LOGSTORE_UPDATED', { logstoreName }));
            }
            const liveIndex = await client.sls.getIndex(projectName, logstoreName);
            if (!liveIndex) {
              logger.warn(lang.__('NESTED_INDEX_RECREATED', { logstoreName }));
              await client.sls.createIndex(projectName, logstoreName);
            }
          } catch (error: unknown) {
            logger.warn(
              lang.__('NESTED_REPAIR_FAILED', { resource: logstoreName, error: String(error) }),
            );
            throw error;
          }
        }
      }
    } else {
      // Logging disabled: the owned index + logstore are deleted from the
      // provider after the function log config is cleared, and the SLS
      // instances are dropped from state. The shared project is released by
      // the destroyer once no logstores remain (issue #214).
      droppedSlsDependentTypes.push(
        'ALIYUN_SLS_INDEX',
        'ALIYUN_SLS_LOGSTORE',
        'ALIYUN_SLS_PROJECT',
      );
    }
  }

  const newIamRole = fn.iam?.role;
  const executionStatements = deriveFc3ExecutionStatements(fn, context, logConfig);
  const iamRoleConfig = newIamRole && typeof newIamRole !== 'string' ? newIamRole : undefined;
  const customRoleName = iamRoleConfig?.name;
  const desiredManagedPolicies = iamRoleConfig?.managed_policies;
  // A role created/recreated in this run must rebind the function even when the
  // compared definition is unchanged — role is not part of extractFc3Definition.
  let roleBindingChanged = false;
  const droppedRamRoleIds = new Set<string>();

  const ramRoleInstance = existingInstances.find((i) => i.type === 'ALIYUN_RAM_ROLE');
  // Issue #234 dual check: a recorded instance is not trusted on its own — when
  // the provider role is gone, the create path below rebuilds it with
  // peer-union grants and drops the stale instance from the resulting state.
  // External roles are recorded with the ARN as the instance id, which is not a
  // valid GetRole roleName input, and the external branch below never consults
  // the probe — so only recorded managed roles are probed.
  const isRecordedRoleExternal = Boolean(ramRoleInstance?.external);
  const cloudRoleExists =
    ramRoleInstance && !isRecordedRoleExternal && typeof newIamRole !== 'string'
      ? Boolean(await client.ram.getRole(ramRoleInstance.id))
      : false;

  if (typeof newIamRole === 'string') {
    // External role - use ARN directly, skip management
    role = { roleName: '', arn: newIamRole };
  } else if (!ramRoleInstance || isRecordedRoleExternal || !cloudRoleExists) {
    const roleName =
      (isRecordedRoleExternal ? undefined : ramRoleInstance?.id) ??
      customRoleName ??
      buildDefaultRoleName(serviceName, context.stage, context.region, fn.key);
    const roleGrant = resolveRoleGrant(context, state, fn, logConfig, roleName);
    logger.info(lang.__('CREATING_RAM_ROLE', { roleName }));
    const ramRole = await client.ram.createRole(
      roleName,
      roleGrant.trustedServices,
      undefined,
      roleGrant.customStatements,
      desiredManagedPolicies,
      roleGrant.executionStatements,
    );
    role = {
      roleName,
      arn: ramRole.arn ?? `acs:ram::${context.accountId}:role/${roleName}`,
    };
    if (ramRoleInstance) {
      droppedRamRoleIds.add(ramRoleInstance.id);
    }
    newDependentInstances.push({
      type: 'ALIYUN_RAM_ROLE',
      id: roleName,
      roleArn: role.arn,
      attributes: { ...ramRole },
    });
    await delay(RAM_ROLE_PROPAGATION_DELAY_MS);
    roleBindingChanged = true;
  } else {
    if (ramRoleInstance) {
      role = {
        roleName: ramRoleInstance.id,
        arn: ramRoleInstance.roleArn ?? `acs:ram::${context.accountId}:role/${ramRoleInstance.id}`,
      };

      const roleGrant = resolveRoleGrant(context, state, fn, logConfig, ramRoleInstance.id);
      await client.ram.updateRoleTrustPolicy(ramRoleInstance.id, roleGrant.trustedServices);
      await client.ram.updateExecutionPolicyDocument(
        ramRoleInstance.id,
        buildFc3ExecutionPolicyDocument(roleGrant.executionStatements, roleGrant.customStatements),
      );

      const existingIam = existingState?.definition?.iam as Record<string, unknown> | undefined;
      const desiredIam = fn.iam;
      const iamChanged = !attributesEqual(existingIam ?? {}, desiredIam ?? {});
      if (iamChanged || options?.force) {
        // Check for statement changes
        const desiredStatements = newIamRole ? newIamRole.statements : undefined;
        const existingRole = existingIam?.role as Record<string, unknown> | undefined;
        const existingStatements =
          existingRole && typeof existingRole !== 'string' ? existingRole.statements : undefined;
        const desiredStatementsVal = (desiredStatements ?? []) as unknown as Record<
          string,
          unknown
        >;
        const existingStatementsVal = (existingStatements ?? []) as unknown as Record<
          string,
          unknown
        >;
        if (!attributesEqual(existingStatementsVal, desiredStatementsVal)) {
          await client.ram.updateRolePolicy(
            ramRoleInstance.id,
            desiredStatements as IamStatement[] | undefined,
            executionStatements,
          );
        }

        // Check for managed policy changes
        const desiredManagedPolicies = newIamRole ? newIamRole.managed_policies : undefined;
        const existingManagedPolicies =
          existingRole && typeof existingRole !== 'string'
            ? existingRole.managed_policies
            : undefined;
        const desiredManagedPoliciesVal = (desiredManagedPolicies ?? []) as unknown as Record<
          string,
          unknown
        >;
        const existingManagedPoliciesVal = (existingManagedPolicies ?? []) as unknown as Record<
          string,
          unknown
        >;
        if (
          desiredManagedPolicies !== undefined &&
          (options?.force ||
            !attributesEqual(existingManagedPoliciesVal, desiredManagedPoliciesVal))
        ) {
          await client.ram.updateManagedPolicies(
            ramRoleInstance.id,
            (desiredManagedPolicies as string[]) ?? [],
          );
        }
      }
    }
  }

  if (fn.network && !hasSecurityGroup) {
    const deps = await createDependentResources(
      context,
      { ...fn, log: false, storage: { ...fn.storage, nas: undefined } },
      serviceName,
      undefined,
      state,
      { skipRole: true },
    );
    securityGroup = deps.securityGroup;
    newDependentInstances.push(
      ...deps.instances.filter((i) => i.type === 'ALIYUN_ECS_SECURITY_GROUP'),
    );
  } else if (hasSecurityGroup) {
    const sgInstance = existingInstances.find((i) => i.type === 'ALIYUN_ECS_SECURITY_GROUP');
    if (sgInstance) {
      securityGroup = { securityGroupId: sgInstance.id };

      // Issue #234 M2: SG rule reconcile — only on a drifted plan item
      // (force): authorize rules missing from the live set, revoke rules the
      // config no longer declares. Invalid config rules are skipped at create
      // time too.
      if (options?.force && fn.network) {
        // Best-effort: a transient SG read failure must not fail the update.
        try {
          const parseRule = (rule: string) => {
            try {
              return parseSecurityGroupRule(rule);
            } catch {
              return null;
            }
          };
          const desiredIngress = (fn.network.security_group.ingress ?? [])
            .map(parseRule)
            .filter((r): r is NonNullable<ReturnType<typeof parseRule>> => Boolean(r));
          const desiredEgress = (fn.network.security_group.egress ?? [])
            .map(parseRule)
            .filter((r): r is NonNullable<ReturnType<typeof parseRule>> => Boolean(r));
          const live = await client.ecs.getSecurityGroupRules(sgInstance.id);
          const liveIngressKeys = (live?.ingressRules ?? []).map((r) =>
            canonicalSecurityGroupRule(r.ipProtocol ?? '', r.portRange ?? '', r.sourceCidrIp ?? ''),
          );
          const liveEgressKeys = (live?.egressRules ?? []).map((r) =>
            canonicalSecurityGroupRule(r.ipProtocol ?? '', r.portRange ?? '', r.destCidrIp ?? ''),
          );
          const missingIngress = desiredIngress.filter(
            (d) =>
              !liveIngressKeys.includes(
                canonicalSecurityGroupRule(d.protocol, d.portRange, d.cidr),
              ),
          );
          const missingEgress = desiredEgress.filter(
            (d) =>
              !liveEgressKeys.includes(canonicalSecurityGroupRule(d.protocol, d.portRange, d.cidr)),
          );
          // The extra check reuses the raw live canonical keys — the same space
          // the missing check uses. Reconstructing a parsed rule here would
          // collapse port ranges (80/443 -> 80) and wrongly revoke matching
          // range rules.
          const desiredIngressKeys = desiredIngress.map((d) =>
            canonicalSecurityGroupRule(d.protocol, d.portRange, d.cidr),
          );
          const desiredEgressKeys = desiredEgress.map((d) =>
            canonicalSecurityGroupRule(d.protocol, d.portRange, d.cidr),
          );
          const extraIngress = (live?.ingressRules ?? []).filter((r, i) => {
            const key = liveIngressKeys[i];
            return !key || !desiredIngressKeys.includes(key);
          });
          const extraEgress = (live?.egressRules ?? []).filter((r, i) => {
            const key = liveEgressKeys[i];
            return !key || !desiredEgressKeys.includes(key);
          });
          if (missingIngress.length > 0 || missingEgress.length > 0) {
            await client.ecs.authorizeSecurityGroupRules(sgInstance.id, 'ingress', missingIngress);
            await client.ecs.authorizeSecurityGroupRules(sgInstance.id, 'egress', missingEgress);
          }
          if (extraIngress.length > 0 || extraEgress.length > 0) {
            const toParsed = (r: {
              ipProtocol?: string;
              portRange?: string;
              sourceCidrIp?: string;
              destCidrIp?: string;
            }): { protocol: string; cidr: string; portRange: string } => ({
              // Live portRange is already in Aliyun wire format — pass verbatim
              // so the revoke matches the rule exactly (ranges included).
              protocol: r.ipProtocol ?? '',
              cidr: r.sourceCidrIp ?? r.destCidrIp ?? '',
              portRange: r.portRange ?? '',
            });
            await client.ecs.revokeSecurityGroupRules(
              sgInstance.id,
              'ingress',
              extraIngress.map(toParsed),
            );
            await client.ecs.revokeSecurityGroupRules(
              sgInstance.id,
              'egress',
              extraEgress.map(toParsed),
            );
          }
          logger.info(
            lang.__('NESTED_SG_RULES_REPAIRED', {
              securityGroupId: sgInstance.id,
              added: String(missingIngress.length + missingEgress.length),
              removed: String(extraIngress.length + extraEgress.length),
            }),
          );
        } catch (error: unknown) {
          logger.warn(
            lang.__('NESTED_REPAIR_FAILED', { resource: sgInstance.id, error: String(error) }),
          );
          throw error;
        }
      }
    }
  }

  if (fn.storage?.nas && fn.storage.nas.length > 0 && fn.network && !hasNasResources) {
    // The SG branch above already created/reused the security group — pass it
    // so the helper reuses it instead of creating an untracked duplicate.
    const sgExistingInstances = securityGroup
      ? [
          {
            type: 'ALIYUN_ECS_SECURITY_GROUP',
            id: securityGroup.securityGroupId,
            attributes: {} as Record<string, unknown>,
          },
        ]
      : [];
    const deps = await createDependentResources(
      context,
      { ...fn, log: false },
      serviceName,
      sgExistingInstances,
      state,
      { skipRole: true },
    );
    nasConfig = deps.nasConfig;
    newDependentInstances.push(...deps.instances.filter((i) => i.type.startsWith('ALIYUN_NAS_')));
  } else if (hasNasResources) {
    const mountTargetInstances = existingInstances.filter(
      (i) => i.type === 'ALIYUN_NAS_MOUNT_TARGET',
    );
    const nasStorageItems = fn.storage?.nas ?? [];

    // Issue #234 M4: nested repair — only on a drifted plan item (force): a
    // file system with no live mount targets gets its mount target recreated
    // (console deletions); extra mount targets are left alone — deleting
    // shared infrastructure on a reconcile is never safe.
    if (options?.force && fn.network) {
      // Best-effort: a transient NAS read failure must not fail the update.
      let failingFsId: string | undefined;
      try {
        const fsInstances = existingInstances.filter((i) => i.type === 'ALIYUN_NAS_FILE_SYSTEM');
        for (const fsEntry of fsInstances) {
          failingFsId = fsEntry.id;
          const liveTargets = await client.nas.listMountTargets(fsEntry.id);
          if (!liveTargets || liveTargets.length === 0) {
            const mountTarget = await client.nas.createMountTarget(
              fsEntry.id,
              buildNasAccessGroupName(
                fn.name,
                context.stage,
                nasStorageItems[0]?.mount_path ?? '/mnt/nas',
              ),
              fn.network.vpc_id,
              fn.network.subnet_ids[0],
            );
            if (mountTarget?.mountTargetDomain) {
              recreatedMountTargets[fsEntry.id] = mountTarget.mountTargetDomain;
            }
            logger.warn(lang.__('NESTED_MOUNT_TARGET_RECREATED', { fileSystemId: fsEntry.id }));
          }
        }
      } catch (error: unknown) {
        logger.warn(
          lang.__('NESTED_REPAIR_FAILED', { resource: failingFsId ?? 'nas', error: String(error) }),
        );
        throw error;
      }
    }

    if (mountTargetInstances.length > 0 && nasStorageItems.length > 0) {
      nasConfig = {
        mountPoints: mountTargetInstances.map((mt, idx) => {
          const [fileSystemId, recordedDomain] = mt.id.split('/');
          // Mount the target that now exists — a just-recreated domain replaces
          // the stale one recorded in state.
          const liveDomain = recreatedMountTargets[fileSystemId] ?? recordedDomain;
          return {
            serverAddr: `${liveDomain}:/`,
            mountDir: nasStorageItems[idx]?.mount_path ?? '/mnt/nas',
          };
        }),
      };
    }
  }

  let config = functionToFc3Config(fn);

  if (logConfig) {
    config = {
      ...config,
      logConfig: {
        project: logConfig.project,
        logstore: logConfig.logstore,
        enableRequestMetrics: true,
        enableInstanceMetrics: true,
      },
    };
  }

  if (role) {
    config = {
      ...config,
      role: role.arn,
    };
  }

  if (securityGroup && fn.network) {
    config = {
      ...config,
      vpcConfig: {
        vpcId: fn.network.vpc_id,
        vSwitchIds: fn.network.subnet_ids,
        securityGroupId: securityGroup.securityGroupId,
      },
    };
  }

  if (nasConfig) {
    config = {
      ...config,
      nasConfig: buildFc3NasConfig(nasConfig.mountPoints),
    };
  }

  const existingConfig = existingState?.definition as ResourceAttributes | undefined;
  const desiredDefinition = extractFc3Definition(config, desiredCodeHash, fn);

  const {
    codeHash: _existingCodeHash,
    iam: _existingIam,
    http: _existingHttp,
    domain: _existingDomain,
    timers: _existingTimers,
    ...existingConfigOnly
  } = existingConfig || {};
  const {
    codeHash: _desiredCodeHash,
    http: _desiredHttp,
    domain: _desiredDomain,
    timers: _desiredTimers,
    ...desiredConfigOnly
  } = desiredDefinition;
  const configChanged = definitionsDiffer(existingConfigOnly, desiredConfigOnly);

  // `force` carries the plan's drifted flag: a live-drift update (state
  // matches config, cloud edited in console) must re-push the config even
  // though state-vs-desired sees no change.
  if (configChanged || roleBindingChanged || options?.force) {
    await client.fc3.updateFunctionConfiguration(config);
  }

  if (codeChanged && codePath) {
    await client.fc3.updateFunctionCode(fn.name, codePath, ossCode);
  }

  if (droppedSlsDependentTypes.length > 0) {
    const slsLogstoreInstance = existingInstances.find((i) => i.type === 'ALIYUN_SLS_LOGSTORE');
    if (slsLogstoreInstance) {
      const [projectName, logstoreName] = slsLogstoreInstance.id.split('/');
      logger.info(lang.__('DELETING_SLS_INDEX', { id: `${projectName}/${logstoreName}` }));
      try {
        await client.sls.deleteIndex(projectName, logstoreName);
      } catch {
        // index already gone — best-effort
      }
      logger.info(lang.__('DELETING_SLS_LOGSTORE', { id: `${projectName}/${logstoreName}` }));
      try {
        await client.sls.deleteLogstore(projectName, logstoreName);
      } catch {
        // logstore already gone — best-effort
      }
    }
    // Release the shared project once no logstores remain in the provider; it
    // is retained (with its state entry) while another service or the gateway
    // still references it.
    const shared = getSharedResource(state, context.stage, SHARED_LOG_PROJECT_KEY);
    if (shared) {
      const releaseResult = await releaseSharedSlsProjectIfUnused(context, client, shared);
      if (releaseResult !== 'retained') {
        releasedSharedProject = true;
      }
    }
  }

  if (!configChanged && !codeChanged) {
    logger.warn(
      lang.__('UPDATING_RESOURCE_WITH_NO_CHANGES', { resourceType: 'function', name: fn.name }),
    );
  }

  const existingHttpTrigger = existingInstances.find(
    (i) => i.type === 'ALIYUN_FC3_HTTP_TRIGGER',
  ) as DependentInstance | undefined;
  const desiredHttpTrigger = fn.triggers?.http;

  if (desiredHttpTrigger && !existingHttpTrigger) {
    const triggerConfig = buildHttpTriggerConfig(desiredHttpTrigger);
    logger.info(
      lang.__('CREATING_HTTP_TRIGGER', { triggerName: 'http-trigger', functionName: fn.name }),
    );
    await client.fc3.createTrigger(fn.name, 'http-trigger', 'http', triggerConfig);
    logger.info(
      lang.__('HTTP_TRIGGER_CREATED', { triggerName: 'http-trigger', functionName: fn.name }),
    );
  } else if (desiredHttpTrigger && existingHttpTrigger) {
    const desiredTriggerConfig = buildHttpTriggerConfig(desiredHttpTrigger);
    const existingAttrs = existingHttpTrigger.attributes ?? {};
    if (options?.repairHttp || !attributesEqual(desiredTriggerConfig, existingAttrs)) {
      logger.info(lang.__('UPDATING_HTTP_TRIGGER', { functionName: fn.name }));
      try {
        await client.fc3.deleteTrigger(fn.name, 'http-trigger');
      } catch (err) {
        const errorCode = (err as { code?: string })?.code;
        if (errorCode !== 'TriggerNotFound') throw err;
      }
      await client.fc3.createTrigger(fn.name, 'http-trigger', 'http', desiredTriggerConfig);
      logger.info(
        lang.__('HTTP_TRIGGER_CREATED', { triggerName: 'http-trigger', functionName: fn.name }),
      );
    }
  } else if (!desiredHttpTrigger && existingHttpTrigger) {
    logger.info(
      lang.__('DELETING_HTTP_TRIGGER', { triggerName: 'http-trigger', functionName: fn.name }),
    );
    try {
      await client.fc3.deleteTrigger(fn.name, 'http-trigger');
      logger.info(lang.__('HTTP_TRIGGER_DELETED', { triggerName: 'http-trigger' }));
    } catch (err) {
      const errorCode = (err as { code?: string })?.code;
      if (errorCode !== 'TriggerNotFound') throw err;
      logger.warn(lang.__('HTTP_TRIGGER_NOT_FOUND', { triggerName: 'http-trigger' }));
    }
  }

  const timerInstances = await reconcileFc3TimerTriggers(context, fn, existingInstances, client);

  // Cross-function merged routes (issue #286): this function's bindings
  // converge the shared domain resources; removed bindings release routes.
  const domainInstances = await reconcileFc3FunctionDomains(
    context,
    fn,
    existingInstances,
    existingState,
    client,
    { repairDomain: options?.repairDomain },
  );

  const functionInfo = await client.fc3.getFunction(fn.name);
  if (!functionInfo) {
    throw new Error(lang.__('REFRESH_STATE_FUNCTION', { name: fn.name }));
  }

  const definition = fn.iam ? { ...desiredDefinition, iam: fn.iam } : desiredDefinition;
  const sid = buildSid('aliyun', 'fc3', context.stage, fn.name);

  const fcInstance = buildFc3InstanceFromProvider(functionInfo, sid);

  const lifecycleInstances: Array<DependentInstance> = [];
  if (fn.triggers?.http) {
    const triggerConfig = buildHttpTriggerConfig(fn.triggers.http);
    lifecycleInstances.push({
      type: 'ALIYUN_FC3_HTTP_TRIGGER',
      id: 'http-trigger',
      sid: buildSid('aliyun', 'fc3-http-trigger', context.stage, fn.name),
      attributes: { ...triggerConfig } as unknown as Record<string, unknown>,
    });
  }
  lifecycleInstances.push(...timerInstances);
  lifecycleInstances.push(...domainInstances);

  const existingDependentInstances = existingInstances
    .filter((i) => i.type !== 'ALIYUN_FC3_FUNCTION')
    .filter((i) => i.type !== 'ALIYUN_FC3_HTTP_TRIGGER')
    .filter((i) => i.type !== TIMER_TRIGGER_INSTANCE_TYPE)
    .filter((i) => i.type !== 'ALIYUN_FC3_CUSTOM_DOMAIN')
    .filter((i) => !(typeof fn.iam?.role === 'string' && i.type === 'ALIYUN_RAM_ROLE'))
    .filter((i) => !(i.type === 'ALIYUN_RAM_ROLE' && droppedRamRoleIds.has(i.id)))
    .filter((i) => !droppedSlsDependentTypes.includes(i.type))
    .map((i) => {
      const { sid: existingSid, id: existingId, ...rest } = i;
      return {
        sid:
          existingSid ??
          buildSid(
            'aliyun',
            i.type?.toString().replace('ALIYUN_', '').toLowerCase() ?? '',
            context.stage,
            existingId?.toString() ?? '',
          ),
        id: existingId?.toString() ?? '',
        ...rest,
      };
    });
  const newDependentInstancesMapped = newDependentInstances.map((dep) => ({
    sid:
      dep.sid ??
      buildSid('aliyun', dep.type.replace('ALIYUN_', '').toLowerCase(), context.stage, dep.id),
    id: dep.id,
    type: dep.type,
    ...(dep.roleArn ? { roleArn: dep.roleArn } : {}),
    ...(dep.external ? { external: dep.external } : {}),
    ...dep.attributes,
  }));

  const resourceState: ResourceState = {
    mode: 'managed',
    region: context.region,
    definition: withLifecycleIntent(
      mergeManagedIntent(existingState?.definition ?? {}, definition),
      definition,
      ['http', 'domains', 'timers'],
    ),
    instances: [
      fcInstance,
      ...lifecycleInstances,
      ...withRecreatedMountTargets(existingDependentInstances, recreatedMountTargets),
      ...newDependentInstancesMapped,
    ] as Array<ResourceInstance>,
    lastUpdated: new Date().toISOString(),
  };

  let finalState: StateFile;
  if (sharedProjectState) {
    finalState = setSharedResource(
      state,
      context.stage,
      SHARED_LOG_PROJECT_KEY,
      sharedProjectState,
    );
  } else if (releasedSharedProject) {
    finalState = removeSharedResource(state, context.stage, SHARED_LOG_PROJECT_KEY);
  } else {
    finalState = state;
  }

  return setResource(finalState, logicalId, resourceState);
};

export const deleteResource = async (
  context: Context,
  functionName: string,
  logicalId: string,
  state: StateFile,
): Promise<StateFile> => {
  const existingState = getResource(state, logicalId);
  const existingInstances = (existingState?.instances ?? []) as Array<DependentInstance>;

  const client = createAliyunClient(context);

  // Delete timers, HTTP trigger and custom domain before function (they depend on it)
  const timerTriggerInstances = existingInstances.filter(
    (i) => i.type === TIMER_TRIGGER_INSTANCE_TYPE,
  );
  for (const timerInstance of timerTriggerInstances) {
    logger.info(
      lang.__('DELETING_TIMER_TRIGGER', {
        triggerName: timerInstance.id,
        functionName,
      }),
    );
    try {
      await client.fc3.deleteTrigger(functionName, timerInstance.id);
      logger.info(lang.__('TIMER_TRIGGER_DELETED', { triggerName: timerInstance.id }));
    } catch (err) {
      if (!isTriggerNotFound(err)) throw err;
      logger.warn(lang.__('TIMER_TRIGGER_NOT_FOUND', { triggerName: timerInstance.id }));
    }
  }

  // Domain routes are released before the trigger/function teardown (issue
  // #286 contract: domain 摘除 → trigger → function). Other functions' routes
  // survive; the domain itself is deleted only when this was the last binding.
  const storedDomainBindings = storedFunctionDomainBindings(
    existingInstances as Array<Record<string, unknown>>,
    FC3_DOMAIN_INSTANCE_TYPE,
  );
  for (const [domainName, binding] of storedDomainBindings) {
    await releaseFc3DomainRoutes(client, domainName, {
      functionName,
      paths: binding.paths,
    });
  }

  const httpTriggerInstance = existingInstances.find((i) => i.type === 'ALIYUN_FC3_HTTP_TRIGGER');
  if (httpTriggerInstance) {
    logger.info(
      lang.__('DELETING_HTTP_TRIGGER', { triggerName: httpTriggerInstance.id, functionName }),
    );
    try {
      await client.fc3.deleteTrigger(functionName, httpTriggerInstance.id);
      logger.info(lang.__('HTTP_TRIGGER_DELETED', { triggerName: httpTriggerInstance.id }));
    } catch (err) {
      const errorCode = (err as { code?: string })?.code;
      if (errorCode === 'TriggerNotFound') {
        logger.warn(lang.__('HTTP_TRIGGER_NOT_FOUND', { triggerName: httpTriggerInstance.id }));
      } else {
        throw err;
      }
    }
  }

  const hasFcFunction = existingInstances.some((i) => i.type === 'ALIYUN_FC3_FUNCTION');
  if (hasFcFunction) {
    try {
      await client.fc3.deleteFunction(functionName);
    } catch (err) {
      const errorCode = (err as { code?: string })?.code;
      if (errorCode === 'FunctionNotFound') {
        logger.warn(
          lang.__('RESOURCE_NOT_FOUND_PROVIDER', { resourceType: 'Function', name: functionName }),
        );
      } else {
        throw err;
      }
    }
  }

  const dependentInstances = existingInstances.filter(
    (i) =>
      i.type !== 'ALIYUN_FC3_FUNCTION' &&
      i.type !== 'ALIYUN_FC3_HTTP_TRIGGER' &&
      i.type !== 'ALIYUN_FC3_CUSTOM_DOMAIN' &&
      !i.type.includes('undefined'),
  );
  if (dependentInstances.length > 0) {
    await deleteDependentResources(context, dependentInstances);
  }

  return removeResource(state, logicalId);
};
