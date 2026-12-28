import { execFile, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';

import { FunctionDomain } from '../../../types';
import { nodeMajor, problem, Service } from './plan';

const docker = promisify(execFile);
type Reply = { codeId?: string; version?: string; result?: unknown; failed?: boolean };

const createProcess = (service: Service, dir: string, snapshot: string) => {
  const name = 'si-local-' + randomUUID();
  const host = path.join(__dirname, 'runtimeHost.js');
  const script = existsSync(host)
    ? host
    : path.resolve(__dirname, '../../../../dist/src/stack/localStack/workspace/runtimeHost.js');
  const child = service.image
    ? spawn('docker', [
        'run',
        '--rm',
        '--pull=never',
        '--name',
        name,
        '-i',
        '--network',
        'none',
        '--read-only',
        '--cap-drop=ALL',
        '--pids-limit',
        '64',
        '--memory',
        '512m',
        '--tmpfs',
        '/tmp:rw,size=32m',
        '-v',
        dir + ':/app:ro',
        '-v',
        script + ':/si.cjs:ro',
        '-v',
        snapshot + ':/config.json:ro',
        '-w',
        '/app',
        '--entrypoint',
        'node',
        service.image,
        '/si.cjs',
      ])
    : spawn(process.execPath, [script], { cwd: dir, env: {} });
  // Never pipe raw application output, stack traces or environment variables to evidence.
  child.stderr.resume();
  const lines = createInterface({ input: child.stdout });
  let pending: ((reply?: Reply) => void) | undefined;
  let closed = false;
  const done = new Promise<void>((resolve) => {
    child.once('close', () => {
      closed = true;
      pending?.();
      resolve();
    });
  });
  child.on('error', () => pending?.());
  child.stdin.on('error', () => pending?.());
  lines.on('line', (line) => {
    try {
      pending?.(JSON.parse(line));
    } catch {
      pending?.();
    }
  });
  const request = (payload: unknown, ms: number, signal: AbortSignal, init = false) =>
    new Promise<Reply>((resolve, reject) => {
      if (signal.aborted || closed) return reject(problem('WORKER_STOPPED', service.alias, 4));
      const abort = () => finish(undefined, 'CANCELLED');
      const timeout = setTimeout(
        () => finish(undefined, init ? 'READINESS_TIMEOUT' : 'FUNCTION_TIMEOUT'),
        ms,
      );
      const finish = (reply?: Reply, reason?: string) => {
        clearTimeout(timeout);
        signal.removeEventListener('abort', abort);
        pending = undefined;
        if (!reply || reply.failed) {
          const missingImage = init && service.image && !reply && !reason;
          reject(
            problem(
              reason ??
                (missingImage
                  ? 'IMAGE_UNAVAILABLE'
                  : init
                    ? 'HANDLER_LOAD_FAILED'
                    : 'HANDLER_FAILED'),
              service.alias,
              missingImage ? 3 : 4,
            ),
          );
        } else resolve(reply);
      };
      pending = finish;
      signal.addEventListener('abort', abort, { once: true });
      child.stdin.write(JSON.stringify(payload) + '\n');
    });
  let closing: Promise<void> | undefined;
  const stop = () =>
    (closing ??= (async () => {
      if (!closed) child.kill('SIGKILL');
      await done;
      if (service.image) {
        // The --rm exit path can race an explicit removal when stdin closes.
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            await docker('docker', ['rm', '-f', name], { timeout: 10000 });
            return;
          } catch (error) {
            if (
              /No such container/i.test(String(error)) ||
              (error as NodeJS.ErrnoException).code === 'ENOENT'
            )
              return;
            if (attempt === 2) throw problem('CONTAINER_CLEANUP_FAILED', service.alias, 4);
            await delay(250);
          }
        }
      }
    })());
  return { request, stop, exited: () => closed };
};

// One slot per function. Reject excess work instead of accumulating an unbounded queue.
export const createSlot = (
  service: Service,
  fn: FunctionDomain,
  dir: string,
  env: Record<string, string>,
  snapshot: string,
  cold: boolean,
  timeout: number,
) => {
  let worker: ReturnType<typeof createProcess> | undefined;
  let busy = false;
  let version: string | undefined;
  let codeId: string | undefined;
  const controller = new AbortController();
  let stopped: Promise<void> | undefined;
  const discard = async () => {
    const old = worker;
    worker = undefined;
    if (old) stopped = old.stop();
    await stopped;
  };
  const prepare = async () => {
    if (controller.signal.aborted) throw problem('CANCELLED', service.alias, 4);
    if (worker && !worker.exited()) return worker;
    const next = createProcess(service, dir, snapshot);
    worker = next;
    const reply = await next.request(
      {
        handler: fn.code!.handler,
        env: { ...env, SI_LOCAL_CONFIG_FILE: service.image ? '/config.json' : snapshot },
      },
      timeout,
      controller.signal,
      true,
    );
    version = reply.version;
    codeId = reply.codeId;
    if (!version || (service.image && version.split('.')[0] !== nodeMajor(fn.code!.runtime)))
      throw problem('RUNTIME_MISMATCH', service.alias, 3);
    return next;
  };
  const invoke = async (event: unknown, context: unknown) => {
    if (busy) throw problem('FUNCTION_BUSY', service.alias, 4);
    busy = true;
    try {
      const current = await prepare();
      const bytes = Buffer.isBuffer(event);
      const response = await current.request(
        { event: bytes ? event.toString('base64') : event, bytes, context },
        (fn.timeout ?? 3) * 1000,
        controller.signal,
      );
      if (cold) await discard();
      return response.result;
    } catch (error) {
      await discard();
      throw error;
    } finally {
      busy = false;
    }
  };
  return {
    prepare,
    invoke,
    interrupt: () => controller.abort(),
    version: () => version,
    codeId: () => codeId,
    stop: async () => {
      controller.abort();
      await discard();
    },
  };
};
