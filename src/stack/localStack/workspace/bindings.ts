import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createServer, RequestListener } from 'node:http';
import { buffer } from 'node:stream/consumers';

import { Service, problem } from './plan';

type Entry = {
  key: string;
  value: string;
  secret: boolean;
  source: { name: string; scope: string; versionNumber: number };
};

export const projectConfig = (s: Service, stage: string, file: string) => {
  try {
    const raw = s.config ? JSON.parse(fs.readFileSync(s.config, 'utf8')) : { stage, entries: [] };
    if (raw.stage !== stage || !Array.isArray(raw.entries)) throw new TypeError();
    const entries = s.include.map((key) => {
      const matches = raw.entries.filter((item: Entry) => item.key === key);
      if (matches.length !== 1) throw new TypeError();
      const { value, secret, source } = matches[0] as Entry;
      const { name, scope, versionNumber } = source;
      if (
        typeof value !== 'string' ||
        typeof secret !== 'boolean' ||
        typeof name !== 'string' ||
        !name ||
        !['org', 'app', 'service', 'stage'].includes(scope) ||
        !Number.isSafeInteger(versionNumber) ||
        versionNumber < 0
      )
        throw new TypeError();
      return { key, value, secret, source: { name, scope, versionNumber } };
    });
    // The projection includes every key and source, including rollbacks below a larger version.
    const identity = createHash('sha256')
      .update(JSON.stringify([s.alias, stage, entries.map(({ key, source }) => [key, source])]))
      .digest('hex');
    fs.writeFileSync(
      file,
      JSON.stringify({ stage, snapshotVersion: parseInt(identity.slice(0, 12), 16), entries }),
      { mode: 0o600 },
    );
    return { identity, values: new Map(entries.map((e) => [e.key, e.value])) };
  } catch {
    throw problem('CONFIG_UNAVAILABLE', s.alias, 3);
  }
};

export const listen = async (port: number, handler: RequestListener, alias: string) => {
  const server = createServer(handler);
  await new Promise<void>((resolve, reject) => {
    server.once('error', () => reject(problem('LISTEN_FAILED', alias, 4)));
    server.listen(port, '127.0.0.1', () => resolve());
  });
  const address = server.address() as { port: number };
  return {
    url: `http://127.0.0.1:${address.port}`,
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
};

const xml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// A single synthetic bucket per endpoint, compatible with ali-oss in cname mode.
export const startOss = async (alias: string, seed: Record<string, string>) => {
  const initial = () =>
    new Map(Object.entries(seed).map(([key, value]) => [key, Buffer.from(value)]));
  let objects = initial();
  const listener = await listen(
    0,
    async (req, res) => {
      const state = objects;
      const fail = (status: number, code: string) => {
        res.writeHead(status, { 'content-type': 'application/xml' });
        res.end(`<Error><Code>${code}</Code><Message>${code}</Message></Error>`);
      };
      try {
        const url = new URL(req.url!, 'http://localhost');
        const key = decodeURIComponent(url.pathname.slice(1));
        if (
          req.headers.range ||
          req.headers['x-oss-copy-source'] ||
          [...url.searchParams.keys()].some((k) => key || !['prefix', 'max-keys'].includes(k))
        )
          return fail(501, 'NotImplemented');
        if (!key && req.method === 'GET') {
          const prefix = url.searchParams.get('prefix') ?? '';
          const limit = Number(url.searchParams.get('max-keys') ?? 1000);
          if (!Number.isInteger(limit) || limit < 1 || limit > 1000)
            return fail(400, 'InvalidArgument');
          const rows = [...state.keys()]
            .sort()
            .filter((k) => k.startsWith(prefix))
            .map(
              (k) =>
                `<Contents><Key>${xml(k)}</Key><Size>${state.get(k)!.length}</Size><StorageClass>Standard</StorageClass><Owner><ID>local</ID><DisplayName>local</DisplayName></Owner></Contents>`,
            );
          res.setHeader('content-type', 'application/xml');
          res.end(
            `<ListBucketResult><Name>si-local</Name><IsTruncated>${rows.length > limit}</IsTruncated>${rows.slice(0, limit).join('')}</ListBucketResult>`,
          );
        } else if (key && req.method === 'PUT') {
          state.set(key, await buffer(req));
          res.end();
        } else if (key && req.method === 'GET') {
          if (!state.has(key)) return fail(404, 'NoSuchKey');
          res.end(state.get(key));
        } else if (key && req.method === 'DELETE') {
          state.delete(key);
          res.writeHead(204).end();
        } else fail(501, 'NotImplemented');
      } catch {
        fail(400, 'InvalidRequest');
      }
    },
    alias,
  );
  return {
    ...listener,
    reset: () => {
      objects = initial();
    },
  };
};
