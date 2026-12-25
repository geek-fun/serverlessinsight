import { createServer } from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const cli = path.join(__dirname, '../../dist/src/commands/index.js');
(existsSync(cli) ? describe : describe.skip)('config command boundary', () => {
  const run = (...args: string[]) => {
    const dir = mkdtempSync(path.join(tmpdir(), 'si-cmd-'));
    try {
      const marker = path.join(dir, 'request');
      const guard = path.join(dir, 'guard.cjs');
      writeFileSync(
        guard,
        `global.fetch = async () => { require('node:fs').writeFileSync(${JSON.stringify(marker)}, 'request'); throw Error('unexpected network'); }`,
      );
      const result = spawnSync(process.execPath, ['--require', guard, cli, ...args], {
        cwd: dir,
        encoding: 'utf8',
        env: { ...process.env, NO_COLOR: '1', SI_LANG: 'en' },
      });
      expect(existsSync(marker)).toBe(false);
      return result;
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };
  it('lists the draft command group and retains the root version flag', () => {
    const help = run('config', '--help');
    expect(help.status).toBe(0);
    for (const name of [
      'list',
      'show',
      'set',
      'delete',
      'release',
      'versions',
      'rollback',
      'discard',
    ])
      expect(help.stdout).toContain(name + ' [options]');
    expect(help.stdout).not.toMatch(/\btag\b/);
    expect(run('--version').stdout).toMatch(/\d+\.\d+\.\d+/);
  }, 30000);
  it.each([
    'tag db',
    'release db --version 1',
    'release db --version=1',
    'rollback db',
    'release db.host',
    'release db redis',
  ])(
    'refuses %s before network access',
    (line) => {
      const result = run('config', ...line.split(' '));
      expect(result.status).toBe(1);
      if (line.includes('--version') || line.startsWith('tag'))
        expect(result.stderr).toContain('si config rollback <name> --to N');
    },
    30000,
  );
  it('writes only draft fields and activates the reviewed set through the dedicated endpoint', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'si-scope-'));
    const writes: unknown[] = [];
    const set = {
      id: 'set-1',
      name: 'db',
      service_id: 'svc',
      scope: 'stage',
      stage: 'prod',
      current_version: 1,
      revision: 2,
      has_draft: false,
    };
    const server = createServer(async (req, res) => {
      const endpoint = req.url!.split('?')[0];
      const reply = (data: unknown) => res.end(JSON.stringify({ code: 2000, data }));
      if (endpoint === '/api/v1/auth/api-keys/validate')
        return reply({ valid: true, org_id: 'tenant', org_slug: 'example', region: 'com' });
      if (endpoint === '/api/v1/state/migrate/targets')
        return reply({ app: { exists: true, id: 'app' }, service: { exists: true, id: 'svc' } });
      if (req.method === 'GET' && endpoint === '/api/v1/config-sets') return reply([set]);
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = JSON.parse(Buffer.concat(chunks).toString() || '{}');
      writes.push([req.method, endpoint, body]);
      if (body.revision === set.revision && endpoint === '/api/v1/config-sets/set-1/draft') {
        set.has_draft = true;
        set.revision++;
        return reply(set);
      }
      if (
        body.revision === set.revision &&
        endpoint === '/api/v1/config-sets/set-1/release' &&
        set.has_draft
      ) {
        set.has_draft = false;
        set.revision++;
        set.current_version++;
        return reply({ ...set, previous_version: 1 });
      }
      res.writeHead(409);
      return reply({});
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    try {
      const port = (server.address() as { port: number }).port;
      // Redirect only the external API boundary. Parse the real YAML and CLI arguments.
      writeFileSync(
        path.join(dir, 'local.cjs'),
        `const request=global.fetch;global.fetch=(url,init)=>{const u=new URL(url);return request('http://127.0.0.1:${port}'+u.pathname+u.search,init)}`,
      );
      writeFileSync(
        path.join(dir, 'serverlessinsight.yml'),
        `version: 0.0.1
org: example
app: demo
service: orders
provider:
  name: aliyun
  region: cn-hangzhou
backend:
  state_manager:
    type: SAAS
functions:
  demo:
    name: demo
    code:
      runtime: nodejs20
      handler: index.handler
      path: .
    memory: 128
    timeout: 30
`,
      );
      const invoke = async (args: string[], input = '') => {
        const child = spawn(
          process.execPath,
          [
            '--require',
            './local.cjs',
            cli,
            'config',
            ...args,
            '--stage',
            'prod',
            '--line',
            'com',
            '-f',
            'serverlessinsight.yml',
          ],
          {
            cwd: dir,
            env: {
              HOME: dir,
              PATH: process.env.PATH,
              SI_LANG: 'en',
              SI_API_KEY: 'si_com_synthetic_input',
            },
          },
        );
        let output = '';
        child.stdout.on('data', (chunk) => {
          output += chunk;
        });
        child.stderr.on('data', (chunk) => {
          output += chunk;
        });
        child.stdin.end(input);
        const code = await new Promise((resolve, reject) => {
          child.on('error', reject);
          child.on('close', resolve);
        });
        expect(output).not.toContain('synthetic-password');
        return code;
      };
      expect(
        await invoke(['set', 'db.password', '--type', 'secret', '--stdin'], 'synthetic-password'),
      ).toBe(0);
      expect(set.current_version).toBe(1);
      expect(await invoke(['release', 'db', '--if-revision', '2'])).toBe(1);
      expect(await invoke(['release', 'db', '--if-revision', '3'])).toBe(0);
      expect(writes).toEqual([
        [
          'PUT',
          '/api/v1/config-sets/set-1/draft',
          {
            revision: 2,
            items: [{ key: 'password', value: 'synthetic-password', type: 'secret' }],
          },
        ],
        ['POST', '/api/v1/config-sets/set-1/release', { revision: 3 }],
      ]);
      expect(set.current_version).toBe(2);
      expect(set.has_draft).toBe(false);
    } finally {
      server.closeAllConnections();
      server.close();
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
