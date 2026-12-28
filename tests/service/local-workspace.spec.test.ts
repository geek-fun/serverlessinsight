import OSS from 'ali-oss';
import JSZip from 'jszip';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { parse } from 'yaml';

import {
  checkService,
  createLocalSession,
  LocalOptions,
  LocalRecord,
  planWorkspace,
} from '../../src';
import { findWorkspace } from '../../src/commands/workspace';

const sample = path.resolve(__dirname, '../../samples/local-workspace');
const cli = path.resolve(__dirname, '../../dist/src/commands/index.js');
let root: string, file: string, code: string, serviceFile: string;
let events: LocalRecord[];
let sessions: ReturnType<typeof createLocalSession>[];
const json = (file: string, data: unknown) => fs.writeFileSync(file, JSON.stringify(data));
const read = (file: string) => parse(fs.readFileSync(file, 'utf8'));
const single = (settings: Record<string, unknown> = {}) =>
  json(file, { services: { pricing: { file: 'pricing/serverlessinsight.yml', ...settings } } });
const create = (opts: Partial<LocalOptions> = {}) => {
  const session = createLocalSession({ file, onRecord: (r) => events.push(r), ...opts });
  sessions.push(session);
  return session;
};
const order = (session: ReturnType<typeof create>, id = 'one') =>
  session.invoke('orders', '/orders', {
    method: 'POST',
    body: JSON.stringify({ id, quantity: 2 }),
    headers: {
      authorization: 'Bearer private-header',
      cookie: 'private-cookie',
      'x-si-parent-id': 'private-parent',
      'x-si-trace-id': 'private-trace',
    },
  });
const waitFor = async (check: () => boolean) => {
  for (let i = 0; i < 200; i++) {
    if (check()) return;
    await sleep(50);
  }
  throw new Error('Condition did not become true');
};
beforeEach(() => {
  sessions = [];
  events = [];
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'si-workspace-test-'));
  fs.cpSync(sample, root, { recursive: true });
  file = path.join(root, 'serverlessinsight.workspace.yml');
  serviceFile = path.join(root, 'pricing/serverlessinsight.yml');
  code = path.join(root, 'pricing/index.js');
  fs.writeFileSync(
    path.join(root, 'index.js'),
    "exports.handler=()=>({statusCode:200,body:'wrong-root'})",
  );
});
afterEach(async () => {
  await Promise.all(sessions.map((s) => s.dispose()));
  fs.rmSync(root, { recursive: true, force: true });
});

it('routes two independent gateway chains with identical function keys, isolated state, retries, timers and traces', async () => {
  const a = create({ stage: 'alpha' }),
    b = create({ stage: 'beta' });
  const [left, right] = await Promise.all([a.start(), b.ready()]);
  expect(left.sessionId).not.toEqual(right.sessionId);
  expect(left.services.map((s) => s.service)).toEqual(['pricing', 'inventory', 'orders']);
  expect(new Set([...left.services, ...right.services].map((s) => s.url)).size).toBe(6);
  expect(await (await order(a, 'private-body')).json()).toEqual({
    hops: ['orders', 'inventory', 'pricing'],
    id: 'private-body',
    price: 34,
    marker: 'alpha',
    created: true,
    calls: 1,
  });
  const spans = events.filter((r) => r.type === 'span' && r.kind !== 'timer');
  expect(spans.map((r) => r.service)).toEqual(['pricing', 'inventory', 'orders']);
  expect(spans[0].parentId).toBe(spans[1].requestId);
  expect(spans[1].parentId).toBe(spans[2].requestId);
  expect(spans[2].parentId).toBeNull();
  expect(new Set(spans.map((s) => s.traceId)).size).toBe(1);
  expect(await (await order(a, 'private-body')).json()).toMatchObject({ created: false, calls: 2 });
  expect(await (await order(b, 'private-body')).json()).toMatchObject({
    marker: 'beta',
    created: true,
    calls: 1,
  });
  expect(JSON.stringify(events)).not.toMatch(/private-|access key|mock-access/i);
  expect((await a.invoke('orders', '/missing')).status).toBe(404);
  expect((await a.invoke('orders', '/si_events/gateway/health')).status).toBe(200);
  expect((await a.invoke('orders', '/si_functions/wrong')).status).toBe(404);
  expect((await a.invoke('orders', '/si_buckets/assets')).status).toBe(404);
  expect(() => a.invoke('orders', '//example.invalid/r')).toThrow();
  await waitFor(() => events.filter((r) => r.kind === 'timer').length >= 2);
  expect(new Set(events.filter((r) => r.kind === 'timer').map((r) => r.sessionId)).size).toBe(2);
  await Promise.all([a.dispose(), a.dispose()]);
  expect(a.inspect().state).toBe('disposed');
  for (const s of left.services) await expect(fetch(s.url!)).rejects.toThrow();
  expect(await (await b.invoke('orders', '/health')).json()).toMatchObject({
    service: 'orders',
    ticks: 1,
  });
  expect(
    events.filter((e) => e.type === 'disposed' && e.sessionId === left.sessionId),
  ).toHaveLength(1);
});

it('keeps unrelated workers ready when a watched dependency breaks and recovers, and resets only its counter', async () => {
  const session = create({ watch: true });
  const original = fs.readFileSync(code, 'utf8');
  await session.start();
  expect(await (await order(session)).json()).toMatchObject({ created: true, calls: 1 });
  fs.writeFileSync(code, "throw new Error('private-code')");
  await waitFor(() => events.some((e) => e.type === 'service-unavailable'));
  expect((await order(session)).status).toBe(503);
  expect((await session.invoke('orders', '/health')).status).toBe(200);
  expect(events.some((e) => e.service === 'pricing' && e.status === 503)).toBe(true);
  fs.writeFileSync(code, original.replace(/quantity\s*\*\s*17/, 'quantity * 21'));
  await waitFor(() => session.inspect().services[0].ready);
  expect(await (await order(session)).json()).toMatchObject({
    price: 42,
    calls: 1,
    created: false,
  });
  expect(
    session
      .inspect()
      .services.slice(1)
      .map((s) => s.revision),
  ).toEqual([1, 1]);
  expect(JSON.stringify(events)).not.toContain('private-code');
});

it('runs the same topology on a single provider with cold counters and strict prefixed ingress', async () => {
  for (const name of ['pricing', 'inventory']) {
    const child = path.join(root, name, 'serverlessinsight.yml');
    const doc = read(child);
    doc.provider = { name: 'aliyun', region: 'cn-hangzhou' };
    doc.functions.api.code.runtime = 'nodejs18';
    delete doc.functions.api.triggers;
    json(child, doc);
  }
  const session = create({ mode: 'cold' });
  await session.start();
  for (const created of [true, false]) {
    expect(await (await order(session)).json()).toMatchObject({
      price: 34,
      calls: 1,
      created,
      hops: ['orders', 'inventory', 'pricing'],
    });
  }
  single();
  const strict = create({ strictPrefix: true });
  await strict.start();
  expect((await strict.invoke('pricing', '/price')).status).toBe(404);
  expect(
    (await strict.invoke('pricing', '/si_functions/api/price', { method: 'POST', body: '{}' }))
      .status,
  ).toBe(200);
});

it('uses synthetic FC credentials, the native HTTP envelope, and a service-local ZIP module', async () => {
  single();
  const doc = read(serviceFile);
  doc.provider = { name: 'aliyun', region: 'cn-hangzhou' };
  doc.functions.api.code = { runtime: 'nodejs18', handler: 'index.handler', path: 'artifact.zip' };
  doc.functions.api.triggers = { http: { auth_type: 'public' } };
  json(serviceFile, doc);
  const zip = new JSZip();
  zip.file(
    'nested/index.js',
    `exports.handler=(raw,ctx,callback)=>{
    const event=JSON.parse(raw.toString());
    console.log('private-stdout',JSON.stringify(process.env));
    callback(null,{statusCode:200,body:JSON.stringify({cwd:process.cwd(),path:event.rawPath,query:event.rawQueryString,
      method:event.requestContext.http.method,key:ctx.credentials.accessKeyId,hostKey:process.env.ALIYUN_ACCESS_KEY_ID})});
  }`,
  );
  fs.writeFileSync(
    path.join(root, 'pricing/artifact.zip'),
    await zip.generateAsync({ type: 'nodebuffer' }),
  );
  const session = create();
  await session.start();
  const data = await (await session.invoke('pricing', '/si_functions/api/sku%2Fx?a=1&a=2')).json();
  expect(data).toEqual({
    cwd: expect.any(String),
    path: '/sku%2Fx',
    query: 'a=1&a=2',
    method: 'GET',
    key: 'mock-access-key-id',
  });
  expect(JSON.stringify(events)).not.toContain('private-stdout');
  await session.dispose();
  expect(fs.existsSync(path.dirname(data.cwd))).toBe(false);
});

it('recycles crashed or timed-out workers, bounds concurrency and marks interrupted work incomplete', async () => {
  single();
  const doc = read(serviceFile);
  doc.functions.api.timeout = 1;
  json(serviceFile, doc);
  fs.writeFileSync(
    code,
    `let n=0;exports.handler=async event=>{
    if(event.path==='/crash')process.exit(0);
    if(event.path==='/hang'){require('fs').writeFileSync('busy','');while(true){}}
    return {body:String(++n)};
  }`,
  );
  const session = create();
  await session.start();
  const count = async () => (await session.invoke('pricing', '/')).text();
  expect(await count()).toBe('1');
  const hung = session.invoke('pricing', '/hang');
  await waitFor(() => fs.existsSync(path.join(root, 'pricing/busy')));
  expect((await session.invoke('pricing', '/')).status).toBe(429);
  expect((await hung).status).toBe(504);
  expect(await count()).toBe('1');
  expect((await session.invoke('pricing', '/crash')).status).toBe(500);
  expect(await count()).toBe('1');
  fs.rmSync(path.join(root, 'pricing/busy'));
  const cancelled = session.invoke('pricing', '/hang').catch(() => undefined);
  await waitFor(() => fs.existsSync(path.join(root, 'pricing/busy')));
  await session.dispose();
  await cancelled;
  expect(events.some((e) => e.outcome === 'incomplete')).toBe(true);
});

it('projects only selected sources and invalidates worker caches on rollback, partial reads and revocation', async () => {
  single({ config: 'input.json', include: ['A.host'], env: { FLAG: '${config_sets.B.flag}' } });
  const input = path.join(root, 'input.json');
  const entry = (name: string, key: string, versionNumber: number) => ({
    key,
    value: 'hidden-' + versionNumber,
    secret: true,
    source: { scope: 'stage', name, versionNumber },
  });
  const seed = (n: number) =>
    json(input, {
      stage: 'default',
      entries: [entry('A', 'A.host', 10), entry('B', 'B.flag', n), entry('B', 'B.extra', 5)],
    });
  seed(1);
  fs.writeFileSync(
    code,
    `exports.handler=()=>{
    const file=process.env.SI_LOCAL_CONFIG_FILE;
    const data=JSON.parse(require('fs').readFileSync(file));
    return {body:JSON.stringify({file,flag:process.env.FLAG,keys:data.entries.map(e=>e.key)})};
  }`,
  );
  const session = create();
  const initial = (await session.start()).services[0].configId;
  const invoke = async () => (await session.invoke('pricing', '/')).json();
  const first = await invoke();
  expect(first).toEqual({ file: expect.any(String), keys: ['A.host', 'B.flag'], flag: 'hidden-1' });
  seed(2);
  await session.refresh('pricing');
  expect(session.inspect().services[0].configId).not.toBe(initial);
  expect((await invoke()).flag).toBe('hidden-2');
  seed(1);
  await session.refresh('pricing');
  expect(session.inspect().services[0].configId).toBe(initial);
  expect((await invoke()).flag).toBe('hidden-1');
  for (const data of [
    { stage: 'default', entries: [entry('A', 'A.host', 10)] },
    { stage: 'other', entries: [] },
    null,
  ]) {
    if (data) json(input, data);
    else fs.unlinkSync(input);
    await expect(session.refresh('pricing')).rejects.toMatchObject({ code: 'CONFIG_UNAVAILABLE' });
    expect(fs.existsSync(first.file)).toBe(false);
    expect((await session.invoke('pricing', '/')).status).toBe(503);
    seed(1);
    await session.refresh('pricing');
  }
  expect(JSON.stringify(events)).not.toMatch(/hidden-|B.extra/);
  await session.dispose();
  expect(fs.existsSync(path.dirname(first.file))).toBe(false);
});

it('supports a real ali-oss client in cname mode with per-session seed, reset, errors and no forwarding', async () => {
  single({ oss: { seed: 'start' } });
  const session = create();
  const endpoint = (await session.start()).services[0].oss!;
  expect(new URL(endpoint).hostname).toBe('127.0.0.1');
  const sdk = new OSS({
    endpoint,
    cname: true,
    secure: false,
    bucket: 'si-local',
    accessKeyId: 'local',
    accessKeySecret: 'local',
  });
  expect((await sdk.get('seed')).content.toString()).toBe('start');
  const bytes = Buffer.from([0, 255, 10, 128]);
  await sdk.put('folder/one&two', bytes);
  expect((await sdk.get('folder/one&two')).content).toEqual(bytes);
  expect(
    (await sdk.list({ prefix: 'folder/', 'max-keys': 10 }, {})).objects.map((o) => o.name),
  ).toEqual(['folder/one&two']);
  await sdk.delete('seed');
  await expect(sdk.get('seed')).rejects.toMatchObject({ code: 'NoSuchKey' });
  expect((await fetch(endpoint + '/?uploads')).status).toBe(501);
  expect((await fetch(endpoint + '/key', { method: 'PATCH' })).status).toBe(501);
  await session.reset();
  expect((await sdk.get('seed')).content.toString()).toBe('start');
  await expect(sdk.get('folder/one&two')).rejects.toMatchObject({ status: 404 });
  await session.dispose();
  await expect(fetch(endpoint)).rejects.toThrow();
});

it('unwinds bound ports on conflict, cancellation and startup timeout', async () => {
  const existing = create();
  const port = Number(new URL((await existing.start()).services[0].url!).port);
  const doc = read(file);
  doc.services.orders.port = port;
  json(file, doc);
  const conflict = create();
  await expect(conflict.start()).rejects.toMatchObject({ code: 'LISTEN_FAILED' });
  for (const s of conflict.inspect().services.filter((s) => s.url))
    await expect(fetch(s.url!)).rejects.toThrow();
  await existing.dispose();
  single({ port });
  fs.writeFileSync(code, 'while(true){}');
  await expect(create({ startupTimeoutMs: 200 }).start()).rejects.toMatchObject({
    code: 'READINESS_TIMEOUT',
  });
  const controller = new AbortController();
  const session = create({ signal: controller.signal });
  const startup = session.start();
  setTimeout(() => controller.abort(), 60);
  await expect(startup).rejects.toMatchObject({ code: 'CANCELLED' });
  await expect(create({ signal: controller.signal }).start()).rejects.toMatchObject({
    code: 'CANCELLED',
  });
  fs.writeFileSync(code, 'exports.handler=()=>({body:"restarted"})');
  const restarted = create();
  await restarted.start();
  expect(await (await restarted.invoke('pricing', '/')).text()).toBe('restarted');
});

it('validates the immutable plan before loading code or opening sockets', () => {
  const plan = planWorkspace({ file });
  expect(Object.isFrozen(plan.services[0].iac.functions![0])).toBe(true);
  expect(() => planWorkspace({ file, strictRuntime: true })).toThrow('RUNTIME_MISMATCH');
  expect(() => planWorkspace({ file, startupTimeoutMs: 0 })).toThrow('INVALID_TIMEOUT');
  const original = read(file);
  for (const [settings, error] of [
    [{ dependsOn: ['orders'] }, 'DEPENDENCY_CYCLE'],
    [{ dependsOn: ['absent'] }, 'MISSING_DEPENDENCY'],
    [{ env: { OTHER: '${services.orders.url}' } }, 'UNDECLARED_BINDING'],
    [{ port: -1 }, 'INVALID_BINDING'],
    [{ env: { NODE_OPTIONS: 'bad' } }, 'INVALID_ENV'],
    [{ include: ['B.flag'] }, 'MISSING_CONFIG'],
    [{ image: 'node:20', oss: {} }, 'ISOLATED_IMAGE_NETWORK'],
    [{ invalid: true }, 'INVALID_SERVICE'],
  ] as const) {
    json(file, {
      services: { ...original.services, pricing: { ...original.services.pricing, ...settings } },
    });
    expect(() => create()).toThrow(error);
  }
  original.services.orders.port = original.services.inventory.port = 8123;
  json(file, original);
  expect(() => create()).toThrow('PORT_CONFLICT');
  fs.writeFileSync(file, 'services:\n  a: {}\n  a: {}');
  expect(() => create()).toThrow('INVALID_WORKSPACE_FILE');
  json(file, { services: {} });
  expect(() => create()).toThrow('INVALID_WORKSPACE');
  single({ file: 'missing.yml' });
  expect(() => create()).toThrow('INVALID_SERVICE_FILE');
  single({ file: path.resolve(__dirname, '../fixtures/aliyun-local/serverlessinsight.yml') });
  expect(() => create()).toThrow('ROUTE_CONFLICT');
});

it('selects explicit files, checks offline and emits JSON through SIGTERM without running user code in check', async () => {
  expect(findWorkspace(file)).toBe(file);
  expect(findWorkspace(serviceFile)).toBeUndefined();
  const renamed = path.join(root, 'custom.yml');
  fs.copyFileSync(file, renamed);
  expect(findWorkspace(renamed)).toBe(renamed);
  fs.appendFileSync(
    code,
    "\nrequire('fs').writeFileSync('executed','');console.log('private-log')",
  );
  const run = (...args: string[]) =>
    spawnSync(process.execPath, [cli, 'local', 'check', '--json', ...args], {
      cwd: root,
      encoding: 'utf8',
    });
  expect(JSON.parse(run().stdout).services).toHaveLength(3);
  expect(JSON.parse(run('-f', serviceFile).stdout).services).toHaveLength(1);
  expect(run('--strict-runtime').status).toBe(3);
  expect(run('--mode', 'bogus').status).toBe(2);
  expect(fs.existsSync(path.join(root, 'pricing/executed'))).toBe(false);
  const child = spawn(process.execPath, [cli, 'local', '--json', '--no-watch', '--debug'], {
    cwd: root,
  });
  const closed = once(child, 'close');
  let out = '',
    diagnostics = '';
  child.stdout.on('data', (chunk) => (out += chunk));
  child.stderr.on('data', (chunk) => (diagnostics += chunk));
  try {
    await waitFor(() => out.includes('"type":"ready"'));
    expect(fs.existsSync(path.join(root, 'pricing/executed'))).toBe(true);
  } finally {
    child.kill('SIGTERM');
    await closed;
  }
  const records = out
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line));
  expect(records.at(-1)).toMatchObject({ version: 1, type: 'disposed', ok: true });
  expect(out + diagnostics).not.toContain('private-log');
}, 60000);

it('reports one missed tick per busy interval and never duplicates timers after reload', async () => {
  single({ file: 'orders/serverlessinsight.yml' });
  const fileName = path.join(root, 'orders/serverlessinsight.yml');
  const doc = read(fileName);
  doc.functions.api.triggers.timer[0].cron = '@every 1s';
  json(fileName, doc);
  fs.writeFileSync(
    path.join(root, 'orders/index.js'),
    'exports.handler=async()=>new Promise(()=>{})',
  );
  const session = create();
  await session.start();
  await session.refresh('pricing');
  await waitFor(() => events.some((e) => e.outcome === 'missed'));
  await session.dispose();
  expect(events.filter((e) => e.outcome === 'missed')).toHaveLength(1);
  expect(events.filter((e) => e.outcome === 'incomplete')).toHaveLength(1);
  expect(events.at(-1)).toMatchObject({ type: 'disposed', ok: true });
});

it('reports partial, unsupported and dynamic SDK capabilities without executing the entry point', () => {
  single({ oss: {} });
  const manifest = path.join(root, 'pricing/package.json');
  json(manifest, { dependencies: { 'cos-nodejs-sdk-v5': '1', '@volcengine/tos-sdk': '2' } });
  fs.writeFileSync(
    code,
    "throw new Error('secret');require('ali-oss');client.put('key');client.copy('key');client[method]();",
  );
  const check = () => checkService(planWorkspace({ file }).services[0]).findings;
  expect(check().map(({ capability, support }) => [capability, support])).toEqual([
    ['dynamic-call', 'unknown'],
    ['ali-oss', 'partial'],
    ['ali-oss.put', 'supported'],
    ['ali-oss.other', 'unsupported'],
    ['cos-nodejs-sdk-v5', 'unsupported'],
    ['@volcengine/tos-sdk', 'unsupported'],
  ]);
  expect(JSON.stringify(check())).not.toContain('secret');
  fs.writeFileSync(manifest, 'invalid');
  expect(check()[0].reason).toBe('INVALID_MANIFEST');
  fs.unlinkSync(code);
  expect(check()[0].reason).toBe('ENTRY_NOT_FOUND');
});

it('keeps the exported local trace cases independent and preserves the unknown missing parent', () => {
  const { scenarios } = read(path.join(__dirname, '../fixtures/local-workspace/evidence-v1.json'));
  const [success, failure, timer, missing] = scenarios.map(
    (s: { spans: LocalRecord[] }) => s.spans,
  );
  expect(new Set([success, failure, timer, missing].map((s) => s[0].traceId)).size).toBe(4);
  for (const event of [...success, ...failure, ...timer, ...missing]) {
    expect(event).toMatchObject({
      version: 1,
      origin: 'local',
      durationMs: expect.any(Number),
      codeId: expect.stringMatching(/^[a-f0-9]{64}$/),
      configId: expect.any(String),
    });
    expect(event).not.toHaveProperty('headers');
    expect(event).not.toHaveProperty('body');
  }
  expect(success[2].parentSpanId).toBe(success[1].spanId);
  expect(failure[0].status).toBe(503);
  expect(failure[2]).toMatchObject({ service: 'pricing', cause: 'HANDLER_FAILED', status: 500 });
  expect(timer[0].outcome).toBe('missed');
  expect(missing[1].parentSpanId).not.toBe(missing[0].spanId);
});

it('isolates simultaneous projections of the same code and refuses stale values after one session loses access', async () => {
  fs.writeFileSync(
    code,
    `exports.handler=()=>{
    const {entries}=JSON.parse(require('fs').readFileSync(process.env.SI_LOCAL_CONFIG_FILE));
    return {body:JSON.stringify([process.env.VALUE,entries.map(e=>e.value)])};
  }`,
  );
  const launch = async (stage: string) => {
    const config = stage + '.json';
    single({ config, env: { VALUE: '${config_sets.app.key}' } });
    json(path.join(root, config), {
      stage,
      entries: [
        {
          key: 'app.key',
          secret: true,
          value: stage + '-only',
          source: { name: 'app', scope: 'stage', versionNumber: 1 },
        },
      ],
    });
    const session = create({ stage });
    await session.start();
    return session;
  };
  const red = await launch('red');
  const blue = await launch('blue');
  const values = async (session: ReturnType<typeof create>) =>
    (await session.invoke('pricing', '/')).json();
  expect(await values(red)).toEqual(['red-only', ['red-only']]);
  expect(await values(blue)).toEqual(['blue-only', ['blue-only']]);
  fs.unlinkSync(path.join(root, 'red.json'));
  await expect(red.refresh('pricing')).rejects.toMatchObject({ code: 'CONFIG_UNAVAILABLE' });
  expect((await red.invoke('pricing', '/')).status).toBe(503);
  expect(await values(blue)).toEqual(['blue-only', ['blue-only']]);
  expect(JSON.stringify(events)).not.toMatch(/red-only|blue-only/);
});
