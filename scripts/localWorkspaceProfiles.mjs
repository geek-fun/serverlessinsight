// Optional integration profiles. Dependencies live in a separate installation prefix.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { parse } from 'yaml';
import { createLocalSession } from '../dist/src/index.js';

const [profile, prefix] = process.argv.slice(2);
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'si-profile-'));
const file = path.join(root, 'serverlessinsight.workspace.yml');
const save = (data) => fs.writeFileSync(file, JSON.stringify(data));
const sessions = [];
const events = [];
async function start() {
  const session = createLocalSession({ file, onRecord: (e) => events.push(e) });
  sessions.push(session);
  await session.start();
  return session;
}
async function framework() {
  const doc = parse(fs.readFileSync(file, 'utf8'));
  const paths = { orders: '/orders', inventory: '/reserve', pricing: '/price' };
  for (const [alias, route] of Object.entries(paths)) {
    const dir = path.join(root, alias);
    fs.renameSync(path.join(dir, 'index.js'), path.join(dir, 'app.js'));
    fs.writeFileSync(
      path.join(dir, 'index.js'),
      `
      const {Hono}=require('hono');
      const adapt=require('@geek-fun/serverless-adapter').default;
      const app=new Hono();
      const {handler}=require('./app');
      app.get('/',c=>c.text('wrong route'));
      app.post('${route}',async c=>{
        const {statusCode,body}=await handler({path:c.req.path,httpMethod:c.req.method,
          headers:c.req.header(),body:await c.req.text()});
        return c.body(body,statusCode,{'content-type':'application/json'});
      });
      const {createConfigSet}=require('@geek-fun/serverless-adapter/config');
      const config=createConfigSet();
      app.get('/health',async c=>c.json({marker:await config.get('store.marker'),ticks}));
      let ticks=0;
      exports.handler=adapt({events:{http:app,timer:({payload})=>{if(payload.job==='heartbeat')ticks++;}}});
    `,
    );
  }
  doc.services.orders.config = 'local.json';
  doc.services.orders.include = ['store.marker'];
  fs.writeFileSync(
    path.join(root, 'local.json'),
    JSON.stringify({
      stage: 'default',
      entries: [
        {
          key: 'store.marker',
          value: 'scoped',
          source: { name: 'store', scope: 'stage', versionNumber: 1 },
          secret: false,
        },
      ],
    }),
  );
  save(doc);
  const session = await start();
  for (const created of [true, false]) {
    const response = await session.invoke('orders', '/orders', {
      method: 'POST',
      body: '{"quantity":4,"id":"sdk"}',
      headers: { 'content-type': 'application/json' },
    });
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.price, 68);
    assert.equal(result.created, created);
    assert.deepEqual(result.hops, ['orders', 'inventory', 'pricing']);
  }
  const spans = events.filter((e) => e.type === 'span' && e.kind !== 'timer');
  assert.equal(spans.length, 6);
  assert.equal(new Set(spans.map((r) => r.traceId)).size, 2);
  await delay(3500);
  assert.deepEqual(await (await session.invoke('orders', '/health')).json(), {
    marker: 'scoped',
    ticks: 1,
  });
}
async function pinned() {
  const pricing = { file: 'pricing/serverlessinsight.yml', image: 'node:20-slim' };
  save({ services: { pricing } });
  const session = await start();
  assert.match(session.inspect().services[0].actual.api, /^20\./);
  const response = await session.invoke('pricing', '/price', {
    method: 'POST',
    body: '{"quantity":3}',
  });
  assert.equal((await response.json()).price, 51);
  await session.dispose();
  pricing.image = 'si-local-not-installed:missing';
  save({ services: { pricing } });
  await assert.rejects(start(), { code: 'IMAGE_UNAVAILABLE' });
}
const docker = (...args) =>
  execFileSync('docker', args, { encoding: 'utf8', timeout: 30000 }).trim();
async function mysql() {
  const name = 'si-mysql-' + randomUUID();
  try {
    docker(
      'run',
      '-d',
      '--rm',
      '--pull=never',
      '--name',
      name,
      '-p',
      '127.0.0.1::3306',
      '--tmpfs',
      '/var/lib/mysql',
      '-e',
      'MYSQL_RANDOM_ROOT_PASSWORD=yes',
      '-e',
      'MYSQL_DATABASE=local',
      '-e',
      'MYSQL_USER=synthetic',
      '-e',
      'MYSQL_PASSWORD=synthetic',
      'mysql:8.4',
    );
    const port = docker('port', name, '3306/tcp').split(':').pop();
    save({ services: { pricing: { file: 'pricing/serverlessinsight.yml', env: { PORT: port } } } });
    fs.writeFileSync(
      path.join(root, 'pricing/index.js'),
      `
      const mysql=require('mysql2/promise');
      exports.handler=async()=>{
        const db=await mysql.createConnection({host:'127.0.0.1',port:+process.env.PORT,
          user:'synthetic',password:'synthetic',database:'local',connectTimeout:1000});
        try {
          await db.query('CREATE TABLE IF NOT EXISTS orders (id INT PRIMARY KEY)');
          await db.query('INSERT IGNORE INTO orders VALUES (1)');
          const [[{total}]]=await db.query('SELECT COUNT(*) AS total FROM orders');
          return {body:String(total)};
        } finally {await db.end();}
      };
    `,
    );
    const session = await start();
    for (let retry = 0; retry < 60; retry++) {
      if ((await session.invoke('pricing', '/')).ok) break;
      await delay(500);
    }
    assert.equal(await (await session.invoke('pricing', '/')).text(), '1');
    await session.dispose();
  } finally {
    docker('rm', '-f', name);
  }
}
// Capture only generated requests and allowlisted spans. A missing span is a
// deliberate omission from an observed trace, never a fabricated success.
async function evidence() {
  const session = await start();
  const request = () =>
    session.invoke('orders', '/orders', { method: 'POST', body: '{"quantity":2,"id":"example"}' });
  const spans = () =>
    events
      .filter((e) => e.type === 'span' && e.kind !== 'timer')
      .slice(-3)
      .reverse();
  assert.equal((await request()).status, 200);
  const success = spans();
  assert.equal((await request()).status, 200);
  const missing = spans();
  assert.notEqual(missing[0].traceId, success[0].traceId);
  assert.equal(success[2].parentSpanId, success[1].spanId);
  fs.writeFileSync(
    path.join(root, 'pricing/index.js'),
    "exports.handler=()=>{throw new Error('synthetic failure')}",
  );
  await session.refresh('pricing');
  assert.equal((await request()).status, 503);
  const failure = spans();
  assert.equal(failure[2].cause, 'HANDLER_FAILED');
  await session.dispose();
  const doc = parse(fs.readFileSync(file, 'utf8'));
  delete doc.services.orders.dependsOn;
  delete doc.services.orders.env;
  save({ services: { orders: doc.services.orders } });
  fs.writeFileSync(
    path.join(root, 'orders/index.js'),
    'exports.handler=async()=>new Promise(()=>{})',
  );
  const serviceFile = path.join(root, 'orders/serverlessinsight.yml');
  const service = parse(fs.readFileSync(serviceFile, 'utf8'));
  service.functions.api.triggers.timer[0].cron = '@every 1s';
  fs.writeFileSync(serviceFile, JSON.stringify(service));
  const timer = await start();
  for (let i = 0; i < 100 && !events.some((e) => e.outcome === 'missed'); i++) await delay(50);
  await timer.dispose();
  const missed = events.find((e) => e.outcome === 'missed');
  assert.ok(missed);
  const fixture = {
    version: 1,
    origin: 'local',
    scenarios: [
      { id: 'success', spans: success },
      { id: 'pricing-error', spans: failure },
      { id: 'missed-timer', spans: [missed] },
      { id: 'missing-span', omitted: 'inventory', spans: [missing[0], missing[2]] },
    ],
  };
  process.stdout.write(JSON.stringify(fixture, null, 2) + '\n');
}
async function main() {
  fs.cpSync(path.join(import.meta.dirname, '../samples/local-workspace'), root, {
    recursive: true,
  });
  if (prefix)
    fs.symlinkSync(
      path.resolve(prefix, 'node_modules'),
      path.join(root, 'node_modules'),
      'junction',
    );
  if (profile === 'evidence') await evidence();
  else if (profile === 'pinned') await pinned();
  else if (profile === 'framework') await framework();
  else if (profile === 'mysql') await mysql();
  else throw new Error('Choose framework, pinned, mysql or evidence');
}
main()
  .finally(async () => {
    try {
      await Promise.all(sessions.map((s) => s.dispose()));
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  })
  .then(() => console.error(profile, 'passed'))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
