import * as fs from 'node:fs';
import * as path from 'node:path';
import * as readline from 'node:readline';
import { parseYaml } from '../parser';
import { getContext, setContext, getIacLocation, logger } from '../common';
import { lang } from '../lang';
import { normalizeScope } from '../common/stateScope';
import { createConfigClient, resolveTargetIds, type ConfigClient } from '../common/configClient';

/**
 * `si config` command group — reads/writes config sets in SI
 * SaaS. Plaintexts are write-only from the CLI: values enter through a hidden
 * prompt or `--stdin`, and existing secret values stay server-side (per-key
 * merges happen server-side), so viewing plaintexts stays a Console action.
 */

type ConfigCommandOptions = {
  location?: string;
  stage?: string;
  scope?: string;
  ifRevision?: string;
  region?: string;
  provider?: string;
  siApiKey?: string;
  org?: string;
  line?: string;
};

const VALID_CONFIG_TYPES = new Set([
  'string',
  'number',
  'boolean',
  'json',
  'yaml',
  'text',
  'secret',
]);
const VALID_CONFIG_SCOPES = new Set(['org', 'app', 'service', 'stage']);

const parseNameAndKey = (nameAndKey: string): { setName: string; itemKey: string } => {
  const dot = nameAndKey.indexOf('.');
  if (dot <= 0 || dot === nameAndKey.length - 1) {
    throw new Error(lang.__('CONFIG_SET_REF_INVALID', { ref: nameAndKey }));
  }
  const setName = nameAndKey.slice(0, dot);
  const itemKey = nameAndKey.slice(dot + 1);
  if (itemKey.includes('.')) {
    throw new Error(lang.__('CONFIG_SET_REF_INVALID', { ref: nameAndKey }));
  }
  return { setName, itemKey };
};

const parsePositiveVersion = (version: number): number => {
  if (!Number.isSafeInteger(version) || version < 1) {
    throw new Error(lang.__('CONFIG_VERSION_INVALID', { version: String(version) }));
  }
  return version;
};

const normalizeScopeFlag = (scope?: string): string | undefined => {
  if (!scope) return undefined;
  const normalized = scope.toLowerCase();
  if (!VALID_CONFIG_SCOPES.has(normalized)) {
    throw new Error(lang.__('CONFIG_SET_INVALID_SCOPE', { scope }));
  }
  return normalized;
};

const yamlScope = async (options: ConfigCommandOptions) => {
  const iacLocation = getIacLocation(options.location);
  const rawIac = parseYaml(iacLocation);
  await setContext({
    stage: options.stage,
    app: rawIac.app,
    service: rawIac.service,
    location: options.location,
    provider: options.provider,
    region: options.region,
    iacProvider: rawIac.provider,
    stages: rawIac.stages,
  });
  const context = getContext();
  const scope = normalizeScope({
    provider: context.provider,
    app: rawIac.app,
    service: rawIac.service,
    stage: context.stage,
    region: context.region,
  });
  return { rawIac, scope };
};

const promptHiddenValue = async (): Promise<string> => {
  if (!process.stdin.isTTY) {
    throw new Error(lang.__('CONFIG_SET_STDIN_NOT_TTY'));
  }
  // Hidden input without writing the value to shell history (
  // `--value` is deliberately unsupported). Write the prompt BEFORE installing
  // `_writeToOutput` suppression so the user actually sees the prompt while
  // typed characters stay off the terminal.
  process.stderr.write(lang.__('CONFIG_SET_VALUE_PROMPT'));
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stderr,
    terminal: true,
  });
  (rl as unknown as { _writeToOutput?: (text: string) => void })._writeToOutput = (
    text: string,
  ) => {
    if (text.includes('\n') || text.includes('\r')) {
      (rl as unknown as { output: { write: (t: string) => void } }).output.write(text);
    }
  };
  try {
    const value: string = await new Promise((resolve) => {
      rl.question('', (answer) => resolve(answer));
    });
    (rl as unknown as { output: { write: (t: string) => void } }).output.write('\n');
    return value;
  } finally {
    rl.close();
  }
};

const readStdinValue = async (): Promise<string> => {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks)
    .toString('utf-8')
    .replace(/\r?\n$/, '');
};

const clientFor = async (
  options: ConfigCommandOptions,
  declaredOrg?: string,
): Promise<ConfigClient> =>
  createConfigClient({
    siApiKey: options.siApiKey,
    declaredOrg,
    org: options.org,
    line: options.line,
    operation: 'config management',
  });

type ConfigSetRecord = {
  id: string;
  name: string;
  scope: string;
  serviceId?: string | null;
  stage: string | null;
  revision: number;
  currentVersion: number;
  hasDraft: boolean;
};
type Item = { key: string; type: string; value: string; description?: string };
type Detail = {
  configSet: ConfigSetRecord;
  versions: Array<{
    versionNumber: number;
    items: Item[];
    createdBy: string;
    createdAt: string;
    changeSummary?: string;
  }>;
  draft: null | {
    items: Item[];
    changes: Array<{ key: string; action: 'added' | 'modified' | 'deleted' }>;
  };
  inherited: Array<Item & { source: { scope: string; versionNumber: number } }>;
};

const setLabel = (set: ConfigSetRecord) =>
  `${set.name} [${set.scope}${set.stage ? '/' + set.stage : ''}]`;
const active = (version: number) => (version ? `v${version}` : lang.__('CONFIG_UNRELEASED'));
const pathFor = (set: ConfigSetRecord) => `/api/v1/config-sets/${set.id}`;
const header = (set: ConfigSetRecord) =>
  lang.__('CONFIG_LIST_ROW', {
    name: setLabel(set),
    active: active(set.currentVersion),
    revision: String(set.revision),
    draft: set.hasDraft ? lang.__('CONFIG_DRAFT') : '-',
  });

const catalog = async (options: ConfigCommandOptions) => {
  const { rawIac, scope } = await yamlScope(options);
  const config = await clientFor(options, rawIac.org);
  const { appId, serviceId } = await resolveTargetIds(config, scope);
  const sets = appId
    ? await config.client.get<ConfigSetRecord[]>(`/api/v1/config-sets?appId=${appId}`)
    : [];
  return { appId, serviceId, scope, sets, client: config.client };
};

export const configList = async (options: ConfigCommandOptions): Promise<void> => {
  const { appId, serviceId, scope, sets } = await catalog(options);
  if (!appId) return void logger.info(lang.__('CONFIG_LIST_NO_APP', { app: scope.app }));
  const visible = sets.filter(
    (s) =>
      (!s.serviceId || s.serviceId === serviceId) &&
      (!options.stage || !s.stage || s.stage === options.stage),
  );
  if (!visible.length) return void logger.info(lang.__('CONFIG_LIST_EMPTY'));
  visible.forEach((set) => logger.info(header(set)));
};

const resolveSet = async (name: string, options: ConfigCommandOptions) => {
  if (!name.trim() || name.includes('.')) throw new Error(lang.__('CONFIG_SET_NAME_REQUIRED'));
  const explicit = normalizeScopeFlag(options.scope);
  if (
    (explicit === 'stage' && !options.stage) ||
    (options.stage && explicit && explicit !== 'stage')
  ) {
    throw new Error(lang.__('CONFIG_SCOPE_CONFLICT'));
  }
  const { appId, serviceId, scope, sets, client } = await catalog(options);
  if (!appId) throw new Error(lang.__('CONFIG_LIST_NO_APP', { app: scope.app }));
  const kind = explicit ?? (options.stage ? 'stage' : 'service');
  if ((kind === 'service' || kind === 'stage') && !serviceId) {
    throw new Error(lang.__('CONFIG_SET_NO_SERVICE', { app: scope.app, service: scope.service }));
  }
  const named = sets.filter((s) => s.name === name && (!s.serviceId || s.serviceId === serviceId));
  const candidates = named.filter(
    (s) => s.scope === kind && (kind !== 'stage' || s.stage === options.stage),
  );
  if (
    (!explicit && !options.stage && named.length && (named.length > 1 || !candidates.length)) ||
    candidates.length > 1
  ) {
    throw new Error(
      lang.__('CONFIG_SET_AMBIGUOUS', { name, matches: named.map(setLabel).join(', ') }),
    );
  }
  const set = candidates[0];
  if (
    set &&
    (!Number.isInteger(set.revision) ||
      (options.ifRevision !== undefined && String(set.revision) !== String(options.ifRevision)))
  ) {
    throw new Error(lang.__('CONFIG_REVIEW_AGAIN'));
  }
  return { set, client, kind, appId, serviceId };
};

const existing = async (name: string, options: ConfigCommandOptions) => {
  const { set, client } = await resolveSet(name, options);
  if (!set) throw new Error(lang.__('CONFIG_SET_NOT_FOUND', { name }));
  return { set, client };
};

export const configSet = async (
  ref: string,
  options: ConfigCommandOptions & { type?: string; stdin?: boolean; description?: string },
): Promise<void> => {
  const { setName, itemKey } = parseNameAndKey(ref);
  const type = options.type?.toLowerCase();
  if (type !== undefined && !VALID_CONFIG_TYPES.has(type))
    throw new Error(lang.__('CONFIG_SET_INVALID_TYPE', { type }));
  normalizeScopeFlag(options.scope);
  if (!options.stdin && !process.stdin.isTTY) throw new Error(lang.__('CONFIG_SET_STDIN_NOT_TTY'));
  const { set, client, kind, appId, serviceId } = await resolveSet(setName, options);
  if (!set && options.ifRevision !== undefined) throw new Error(lang.__('CONFIG_REVIEW_AGAIN'));
  const value = options.stdin ? await readStdinValue() : await promptHiddenValue();
  if (!value) throw new Error(lang.__('CONFIG_SET_VALUE_EMPTY'));
  const item = {
    key: itemKey,
    value,
    ...(options.description !== undefined ? { description: options.description } : {}),
  };
  if (set) {
    await client.put(`${pathFor(set)}/draft`, {
      revision: set.revision,
      items: [{ ...item, ...(type ? { type } : {}) }],
    });
    logger.info(lang.__('CONFIG_SET_MERGED', { ref, name: setLabel(set) }));
    return;
  }
  await client.post('/api/v1/config-sets/drafts', {
    name: setName,
    scope: kind,
    app_id: appId,
    ...(kind === 'service' || kind === 'stage' ? { service_id: serviceId } : {}),
    ...(options.stage ? { stage: options.stage } : {}),
    items: [{ ...item, type: type ?? 'string' }],
  });
  logger.info(lang.__('CONFIG_SET_CREATED', { name: setName, scope: options.stage ?? kind }));
};

export const configDelete = async (ref: string, options: ConfigCommandOptions): Promise<void> => {
  const { setName, itemKey } = parseNameAndKey(ref);
  const { set, client } = await existing(setName, options);
  await client.put(`${pathFor(set)}/draft`, { revision: set.revision, remove_keys: [itemKey] });
  logger.info(lang.__('CONFIG_KEY_DELETED', { ref, name: setLabel(set) }));
};

const detailOf = async (name: string, options: ConfigCommandOptions) => {
  const { set, client } = await existing(name, options);
  const detail = await client.get<Detail>(pathFor(set));
  if (detail.configSet.revision !== set.revision) throw new Error(lang.__('CONFIG_REVIEW_AGAIN'));
  return detail;
};

export const configVersions = async (
  name: string,
  options: ConfigCommandOptions,
): Promise<void> => {
  const { configSet, versions } = await detailOf(name, options);
  if (!versions.length) logger.info(header(configSet));
  versions.forEach((v) =>
    logger.info(
      lang.__('CONFIG_VERSIONS_ROW', {
        version: String(v.versionNumber),
        active: v.versionNumber === configSet.currentVersion ? lang.__('CONFIG_ACTIVE') : '',
        items: String(v.items.length),
        when: v.createdAt,
        by: v.createdBy ?? '-',
        summary: v.changeSummary ?? '',
      }),
    ),
  );
};

const display = (item?: Item) =>
  !item ? '—' : item.type === 'secret' ? '********' : JSON.stringify(item.value);

export const configShow = async (name: string, options: ConfigCommandOptions): Promise<void> => {
  const { configSet, versions, draft, inherited } = await detailOf(name, options);
  const current = versions.find((v) => v.versionNumber === configSet.currentVersion)?.items ?? [];
  const local = new Map(current.map((i) => [i.key, i]));
  const parents = new Map(inherited.map((i) => [i.key.slice(name.length + 1), i]));
  logger.info(header(configSet));
  const source = (key: string) => {
    const parent = parents.get(key);
    return parent
      ? `${display(parent)} [${parent.source.scope} v${parent.source.versionNumber}]`
      : '—';
  };
  new Set([...local.keys(), ...parents.keys()]).forEach((key) => {
    const value = local.has(key)
      ? `${display(local.get(key))} [${configSet.scope} v${configSet.currentVersion}]`
      : source(key);
    logger.info(`  ${key}  ${value}`);
  });
  if (!draft) return;
  logger.info(lang.__('CONFIG_DRAFT'));
  const labels = { added: '+', modified: '~', deleted: '-' };
  draft.changes.forEach(({ key, action }) => {
    const next = draft.items.find((i) => i.key === key);
    const previous = local.get(key);
    const metadata = (i: Item) => [i.type, i.description].filter(Boolean).join(' · ');
    const details =
      previous && next && metadata(previous) !== metadata(next)
        ? ` [${metadata(previous)} → ${metadata(next)}]`
        : '';
    logger.info(
      `  ${labels[action]} ${key}  ${local.has(key) ? display(local.get(key)) : source(key)} → ${next ? display(next) : source(key)}${details}`,
    );
  });
};

const activate = async (name: string, options: ConfigCommandOptions, to?: number) => {
  const { set, client } = await existing(name, options);
  const action = to === undefined ? 'release' : 'rollback';
  const result = await client.post<{ currentVersion: number; previousVersion: number }>(
    `${pathFor(set)}/${action}`,
    {
      revision: set.revision,
      ...(to === undefined ? {} : { to }),
    },
  );
  logger.info(
    lang.__('CONFIG_RELEASED', {
      name: setLabel(set),
      from: active(result.previousVersion),
      to: active(result.currentVersion),
    }),
  );
};
export const configRelease = async (name: string, options: ConfigCommandOptions) =>
  activate(name, options);
export const configRollback = async (
  name: string,
  options: ConfigCommandOptions & { to: number },
) => activate(name, options, parsePositiveVersion(options.to));
export const configDiscard = async (name: string, options: ConfigCommandOptions): Promise<void> => {
  const { set, client } = await existing(name, options);
  await client.post(`${pathFor(set)}/discard`, { revision: set.revision });
  logger.info(lang.__('CONFIG_DISCARDED', { name: setLabel(set) }));
};

const snapshotPath = (projectDir: string) =>
  path.join(projectDir, '.serverlessinsight', 'local-config.json');

export const clearLocalConfigSnapshot = (projectDir = process.cwd()): void => {
  fs.rmSync(snapshotPath(projectDir), { force: true });
};

/** `si local` companion: write the merged snapshot the runtime
 * SDK reads in local mode. Owner-only permissions (0600) because decrypted
 * secrets may be included in the snapshot. */
export const writeLocalConfigSnapshot = async (
  snapshot: {
    stage: string;
    snapshotVersion: number;
    entries: Array<{ key: string; value: string; secret: boolean; source?: unknown }>;
  },
  projectDir = process.cwd(),
): Promise<string> => {
  const file = snapshotPath(projectDir);
  const dir = path.dirname(file);
  fs.mkdirSync(dir, { recursive: true });
  // Only expose a complete, owner-readable file, even when rewriting an older file.
  const temp = fs.mkdtempSync(path.join(dir, '.local-config-'));
  try {
    const staged = path.join(temp, 'snapshot');
    fs.writeFileSync(staged, JSON.stringify(snapshot, null, 2), { mode: 0o600 });
    fs.renameSync(staged, file);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
  return file;
};
