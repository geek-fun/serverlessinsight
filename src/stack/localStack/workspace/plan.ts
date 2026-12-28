import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { getIacDefinition, ProviderEnum } from '../../../common';
import { lang } from '../../../lang';
import { parseYaml, revalYaml } from '../../../parser';
import { EventTypes, ServerlessIac } from '../../../types';
import { getLocalHttpAdapter } from '../httpAdapter';

export const WORKSPACE_FILE = 'serverlessinsight.workspace.yml';

export type LocalOptions = {
  file: string;
  singleFile?: boolean;
  stage?: string;
  mode?: 'cold' | 'warm';
  strictRuntime?: boolean;
  strictPrefix?: boolean;
  watch?: boolean;
  startupTimeoutMs?: number;
  signal?: AbortSignal;
  onRecord?: (record: LocalRecord) => void;
};

export type LocalRecord = {
  version: 1;
  origin: 'local';
  sessionId: string;
  type: string;
  timestamp: string;
  [key: string]: unknown;
};

export type Service = {
  alias: string;
  file: string;
  iac: ServerlessIac;
  dependsOn: string[];
  env: Record<string, string>;
  port: number;
  image?: string;
  config?: string;
  include: string[];
  oss?: Record<string, string>;
};

export const problem = (reason: string, service = 'workspace', exitCode = 2) =>
  Object.assign(new Error(lang.__('LOCAL_WORKSPACE_ERROR', { service, reason })), {
    code: reason,
    service,
    exitCode,
  });

const record = (input: unknown): input is Record<string, unknown> =>
  !!input && typeof input === 'object' && !Array.isArray(input);

const names = (input: unknown): input is string[] =>
  Array.isArray(input) &&
  input.every((v) => typeof v === 'string') &&
  new Set(input).size === input.length;

const strings = (input: unknown): input is Record<string, string> =>
  record(input) && Object.values(input).every((v) => typeof v === 'string');

const freeze = <T>(obj: T): T => {
  if (obj && typeof obj === 'object') {
    Object.values(obj).forEach(freeze);
    Object.freeze(obj);
  }
  return obj;
};

const readService = (file: string, stage: string, alias: string) => {
  try {
    const { app, service, stages, provider } = parseYaml(file);
    return revalYaml(file, {
      app,
      service,
      stages,
      stage,
      provider: provider.name,
      region: provider.region,
      iacLocation: file,
      accessKeyId: '',
      accessKeySecret: '',
    });
  } catch {
    // Parser and YAML exceptions can include fragments of the source, including secrets.
    throw problem('INVALID_SERVICE_FILE', alias);
  }
};

const validateRoutes = ({ alias, iac }: Service) => {
  const paths: { path: string; method: string }[] = [];
  for (const event of iac.events ?? []) {
    if (event.type !== EventTypes.API_GATEWAY || iac.provider.name === ProviderEnum.TENCENT)
      throw problem('UNSUPPORTED_GATEWAY', alias, 3);
    for (const trigger of event.triggers) {
      if (!trigger.backend || !getIacDefinition(iac, trigger.backend))
        throw problem('MISSING_BACKEND', alias);
      const method = trigger.method;
      const route =
        iac.provider.name === ProviderEnum.VOLCENGINE
          ? trigger.path
          : trigger.path.replace(/\/+$/, '').replace(/\[[^/]+\]/g, '[]');
      if (
        paths.some(
          (p) =>
            p.path === route && (p.method === method || p.method === 'ANY' || method === 'ANY'),
        )
      )
        throw problem('ROUTE_CONFLICT', alias);
      paths.push({ path: route, method });
    }
  }
};

export const nodeMajor = (runtime: string) => /^node(?:js)?(\d+)(?:\/v1)?$/.exec(runtime)?.[1];

export const planWorkspace = (options: LocalOptions) => {
  const stage = options.stage ?? 'default';
  const root = path.dirname(path.resolve(options.file));
  let doc: unknown;
  try {
    doc = options.singleFile
      ? { services: { local: { file: path.resolve(options.file) } } }
      : parse(fs.readFileSync(options.file, 'utf8'));
  } catch {
    throw problem('INVALID_WORKSPACE_FILE');
  }
  if (
    !record(doc) ||
    !record(doc.services) ||
    !Object.keys(doc.services).length ||
    Object.keys(doc).some((k) => k !== 'services')
  )
    throw problem('INVALID_WORKSPACE');
  if (options.mode && !['warm', 'cold'].includes(options.mode)) throw problem('INVALID_MODE');
  if (
    options.startupTimeoutMs !== undefined &&
    (!Number.isSafeInteger(options.startupTimeoutMs) || options.startupTimeoutMs < 1)
  )
    throw problem('INVALID_TIMEOUT');
  const services = new Map<string, Service>();
  const ports = new Set<number>();
  for (const [alias, entry] of Object.entries(doc.services)) {
    if (
      !/^[a-zA-Z][\w-]*$/.test(alias) ||
      !record(entry) ||
      typeof entry.file !== 'string' ||
      Object.keys(entry).some(
        (k) =>
          !['file', 'dependsOn', 'env', 'port', 'image', 'config', 'include', 'oss'].includes(k),
      )
    )
      throw problem('INVALID_SERVICE');
    const { dependsOn = [], env = {}, port = 0, image, config, include = [], oss } = entry;
    if (
      !names(dependsOn) ||
      !strings(env) ||
      !names(include) ||
      (config !== undefined && typeof config !== 'string') ||
      (oss !== undefined && !strings(oss)) ||
      (image !== undefined && (typeof image !== 'string' || !/^[\w][\w./:@-]*$/.test(image))) ||
      typeof port !== 'number' ||
      !Number.isInteger(port) ||
      port < 0 ||
      port > 65535
    )
      throw problem('INVALID_BINDING', alias);
    if (port && ports.has(port)) throw problem('PORT_CONFLICT', alias);
    ports.add(port);
    if (image && (dependsOn.length || oss)) throw problem('ISOLATED_IMAGE_NETWORK', alias, 3);
    const file = path.resolve(root, entry.file);
    const iac = readService(file, stage, alias);
    if (options.singleFile)
      for (const fn of iac.functions ?? []) if (fn.code) fn.code.path = path.resolve(fn.code.path);
    if (!iac.functions?.length) throw problem('MISSING_FUNCTION', alias);
    if (
      ![ProviderEnum.ALIYUN, ProviderEnum.TENCENT, ProviderEnum.VOLCENGINE].includes(
        iac.provider.name,
      )
    )
      throw problem('UNSUPPORTED_PROVIDER', alias, 3);
    const refs = new Set(include);
    const service: Service = {
      alias,
      file,
      iac,
      dependsOn,
      env,
      port,
      image,
      config: config && path.resolve(root, config),
      include,
      oss,
    };
    validateRoutes(service);
    for (const fn of iac.functions) {
      const major = fn.code && nodeMajor(fn.code.runtime);
      if (!fn.code || !major || fn.container) throw problem('UNSUPPORTED_RUNTIME', alias, 3);
      try {
        getLocalHttpAdapter(iac.provider.name).validate(fn);
      } catch {
        throw problem('UNSUPPORTED_RUNTIME', alias, 3);
      }
      if (!image && options.strictRuntime && major !== process.versions.node.split('.')[0])
        throw problem('RUNTIME_MISMATCH', alias, 3);
      const module = fn.code.handler.slice(0, fn.code.handler.lastIndexOf('.'));
      if (!module || path.isAbsolute(module) || module.split(/[/\\]/).includes('..'))
        throw problem('INVALID_HANDLER_PATH', alias);
      if (!fs.existsSync(path.resolve(path.dirname(file), fn.code.path)))
        throw problem('MISSING_CODE', alias);
      for (const [key, value] of Object.entries({ ...fn.environment, ...env })) {
        if (
          !/^[a-zA-Z_]\w*$/.test(key) ||
          /^(NODE_OPTIONS|NODE_PATH|SI_LOCAL_.*|SI_CONFIG_TOKEN|SI_CONSOLE_URL|LD_PRELOAD|DYLD_.*)$/i.test(
            key,
          )
        )
          throw problem('INVALID_ENV', alias);
        for (const [, ref] of String(value).matchAll(/\$\{([^}]+)\}/g)) {
          const [, dep] = /^services\.([\w-]+)\.url$/.exec(ref) ?? [];
          if (ref.startsWith('config_sets.')) refs.add(ref.slice(12));
          else if (ref === 'ctx.stage' || (oss && ref === 'oss.url')) continue;
          else if (!dep || !dependsOn.includes(dep)) throw problem('UNDECLARED_BINDING', alias);
        }
      }
    }
    if (refs.size && !config) throw problem('MISSING_CONFIG', alias, 3);
    service.include = [...refs].sort();
    services.set(alias, service);
  }
  const ordered: Service[] = [];
  const visiting = new Set<string>();
  const visit = (alias: string) => {
    const service = services.get(alias);
    if (!service) throw problem('MISSING_DEPENDENCY');
    if (ordered.includes(service)) return;
    if (visiting.has(alias)) throw problem('DEPENDENCY_CYCLE', alias);
    visiting.add(alias);
    service.dependsOn.forEach(visit);
    ordered.push(service);
    visiting.delete(alias);
  };
  services.forEach((s) => visit(s.alias));
  return freeze({ stage, services: ordered, mode: options.mode ?? 'warm' });
};

export const describeService = (s: Service) => ({
  service: s.alias,
  provider: s.iac.provider.name,
  region: s.iac.provider.region,
  dependsOn: s.dependsOn,
  functions: s.iac.functions!.map((fn) => ({
    key: fn.key,
    declared: fn.code!.runtime,
    timers: fn.triggers?.timer?.filter((t) => t.enable !== false).length ?? 0,
  })),
  execution: s.image ? 'container' : 'host',
  gatewayCount: s.iac.events?.length ?? 0,
  resources: s.oss ? ['oss'] : [],
});
