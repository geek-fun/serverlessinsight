// Standalone child entry point, also mounted read-only in pinned Node images.
// Reserve stdout for the protocol before loading any application code.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const write = process.stdout.write.bind(process.stdout);
process.stdout.write = process.stderr.write.bind(process.stderr);
const send = (data: unknown) => write(JSON.stringify(data) + '\n');

const load = async (handler: string) => {
  const dot = handler.lastIndexOf('.');
  const filename = resolve(handler.slice(0, dot));
  const codeId = createHash('sha256')
    .update(readFileSync(require.resolve(filename)))
    .digest('hex');
  let module;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    module = require(filename);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ERR_REQUIRE_ESM') throw error;
    const dynamicImport = new Function('url', 'return import(url)');
    module = await dynamicImport(pathToFileURL(require.resolve(filename)).href);
  }
  const fn = module[handler.slice(dot + 1)];
  if (typeof fn !== 'function') throw new TypeError();
  return {
    codeId,
    fn: fn as (
      event: unknown,
      context: unknown,
      callback?: (error: unknown, result: unknown) => void,
    ) => unknown,
  };
};

const run = async () => {
  const input = createInterface({ input: process.stdin });
  let fn!: Awaited<ReturnType<typeof load>>['fn'];
  for await (const line of input) {
    try {
      const { handler, env, event, context, bytes } = JSON.parse(line);
      if (handler) {
        Object.assign(process.env, env);
        const loaded = await load(handler);
        fn = loaded.fn;
        send({ version: process.versions.node, codeId: loaded.codeId });
        continue;
      }
      if (context?.service && context?.function) {
        context.logger = console;
        context.tracing.parseOpenTracingBaggages = () => ({});
      }
      const data = bytes ? Buffer.from(event, 'base64') : event;
      const result =
        fn.length < 3
          ? await fn(data, context)
          : await new Promise((resolve, reject) =>
              fn(data, context, (err: unknown, value: unknown) =>
                err ? reject(err) : resolve(value),
              ),
            );
      send({ result });
    } catch {
      send({ failed: true });
    }
  }
};
void run();
