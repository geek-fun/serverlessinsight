import fs from 'node:fs';
import path from 'node:path';
import { IncomingMessage, ServerResponse } from 'node:http';

import { ProviderEnum } from '../../../common';
import { FunctionDomain } from '../../../types';
import { getLocalHttpAdapter } from '../httpAdapter';
import { buildLocalContext } from '../localContext';
import { generateProviderRequestId, generateRequestId } from '../requestId';
import { buildTimerEvent, scheduleLocalTimers } from '../timer';
import { resolveCodeDir } from '../utils';
import { listen, projectConfig, startOss } from './bindings';
import { LocalOptions, Service, describeService, problem } from './plan';
import { nativeEvent, routeRequest, sendResponse } from './routing';
import { createSlot } from './runtime';

type Context = {
  options: LocalOptions;
  stage: string;
  directory: string;
  urls: Map<string, string>;
  active: Map<string, string>;
  emit: (type: string, data: Record<string, unknown>) => void;
};

const statusFor = (error: unknown) => {
  const { code, statusCode } = error as { code?: string; statusCode?: number };
  if (code === 'FUNCTION_TIMEOUT') return 504;
  if (code === 'FUNCTION_BUSY') return 429;
  if (code === 'SERVICE_UNAVAILABLE' || code === 'CANCELLED') return 503;
  return statusCode ?? 500;
};

export const createService = (s: Service, ctx: Context) => {
  const { options, stage, active, emit } = ctx;
  const { alias, iac } = s;
  const provider = iac.provider.name;
  const adapter = getLocalHttpAdapter(provider);
  const snapshot = path.join(ctx.directory, alias + '.json');
  const slots = new Map<string, ReturnType<typeof createSlot>>();
  const inFlight = new Set<Promise<unknown>>();
  const track = <T>(task: Promise<T>) => {
    inFlight.add(task);
    return task.finally(() => inFlight.delete(task));
  };
  const extracted = new Set<string>();
  const watchers: fs.FSWatcher[] = [];
  let endpoint: Awaited<ReturnType<typeof listen>> | undefined;
  let oss: Awaited<ReturnType<typeof startOss>> | undefined;
  let configId: string | undefined;
  let revision = 0;
  let available = false;
  let stopped = false;
  let timerStop: (() => void) | undefined;
  let debounce: NodeJS.Timeout | undefined;
  let pending = Promise.resolve();

  const inspect = () => ({
    ...describeService(s),
    ready: available,
    url: endpoint?.url,
    oss: oss?.url,
    revision,
    configId,
    actual: Object.fromEntries([...slots].map(([key, slot]) => [key, slot.version()])),
  });

  const span = (fn: FunctionDomain, kind: string, req?: IncomingMessage) => {
    const id = generateProviderRequestId(provider);
    const parent = req?.headers['x-si-parent-id'];
    const linked =
      typeof parent === 'string' &&
      active.get(parent) === req?.headers['x-si-trace-id'] &&
      active.has(parent);
    const traceId = linked ? active.get(parent)! : generateRequestId();
    active.set(id, traceId);
    if (req) {
      req.headers['x-si-parent-id'] = id;
      req.headers['x-si-trace-id'] = traceId;
    }
    const start = performance.now();
    const data = {
      service: alias,
      provider,
      region: iac.provider.region,
      execution: s.image ? 'container' : 'host',
      spanId: id,
      parentSpanId: linked ? parent : null,
      codeId: slots.get(fn.key)?.codeId(),
      function: fn.key,
      kind,
      requestId: id,
      traceId,
      parentId: linked ? parent : null,
      declared: fn.code!.runtime,
      actual: slots.get(fn.key)?.version(),
      revision,
      configId,
    };
    const finish = (status: number, outcome?: string, cause?: string) => {
      active.delete(id);
      emit('span', {
        ...data,
        status,
        cause,
        outcome: outcome ?? (status >= 400 ? 'error' : 'ok'),
        durationMs: Math.round(performance.now() - start),
      });
    };
    return { id, finish };
  };

  const execute = async (fn: FunctionDomain, event: unknown, context: unknown) => {
    const slot = slots.get(fn.key);
    if (!available || !slot) throw problem('SERVICE_UNAVAILABLE', alias, 4);
    if (provider === ProviderEnum.ALIYUN) {
      Object.assign(context as object, {
        accountId: '000000000000',
        credentials: {
          accessKeyId: 'mock-access-key-id',
          accessKeySecret: 'mock-access-key-secret',
          securityToken: '',
        },
      });
    }
    return slot.invoke(event, context);
  };

  const handle = async (req: IncomingMessage, res: ServerResponse) => {
    const route = routeRequest(s, req, stage, options.strictPrefix);
    if (!route) return res.writeHead(404).end();
    const { fn, request } = route;
    const trace = span(fn, request.kind, req);
    const generation = revision;
    let status = 500;
    let cause: string | undefined;
    try {
      const input = await adapter.buildInvocation(req, request, iac, fn, trace.id);
      if (generation !== revision) throw problem('SERVICE_UNAVAILABLE', alias, 4);
      const event = nativeEvent(s, fn, request, req, input.event, trace.id);
      const result = await execute(fn, event, input.context);
      const output = adapter.transformResponse(result, request.kind);
      sendResponse(res, output);
      status = output.statusCode;
    } catch (error) {
      status = statusFor(error);
      cause =
        error instanceof Error && 'exitCode' in error
          ? (error as ReturnType<typeof problem>).code
          : 'INVALID_HTTP';
      if (!res.headersSent) res.writeHead(status);
      res.end();
    } finally {
      trace.finish(
        status,
        res.destroyed || stopped || generation !== revision ? 'incomplete' : undefined,
        cause,
      );
    }
  };

  const clear = async () => {
    available = false;
    const old = [...slots.values()];
    slots.clear();
    const stoppedSlots = await Promise.allSettled(old.map((slot) => slot.stop()));
    for (const tmp of extracted) fs.rmSync(tmp, { recursive: true, force: true });
    extracted.clear();
    fs.rmSync(snapshot, { force: true });
    configId = undefined;
    if (stoppedSlots.some((r) => r.status === 'rejected'))
      throw problem('WORKER_CLEANUP_FAILED', alias, 4);
  };

  const load = async () => {
    await clear();
    if (stopped) throw problem('CANCELLED', alias, 4);
    try {
      const config = projectConfig(s, stage, snapshot);
      configId = config.identity;
      revision++;
      for (const fn of iac.functions!) {
        const code = fn.code!;
        const source = path.resolve(path.dirname(s.file), code.path);
        if (!fs.existsSync(source)) throw problem('MISSING_CODE', alias);
        const { codeDir, tempDir } = await resolveCodeDir(source);
        if (tempDir) extracted.add(tempDir);
        if (stopped) throw problem('CANCELLED', alias, 4);
        const env = Object.fromEntries(
          Object.entries({ ...fn.environment, ...s.env }).map(([key, value]) => [
            key,
            String(value).replace(/\$\{([^}]+)\}/g, (_, ref: string) => {
              if (ref === 'ctx.stage') return stage;
              if (ref === 'oss.url') return oss!.url;
              if (ref.startsWith('config_sets.')) return config.values.get(ref.slice(12))!;
              return ctx.urls.get(ref.split('.')[1])!;
            }),
          ]),
        );
        const slot = createSlot(
          s,
          fn,
          codeDir,
          env,
          snapshot,
          options.mode === 'cold',
          options.startupTimeoutMs ?? 10000,
        );
        slots.set(fn.key, slot);
        await slot.prepare();
      }
      available = true;
      emit('service-ready', inspect());
    } catch (error) {
      await clear();
      emit('service-unavailable', { service: alias });
      throw error;
    }
  };

  const reload = () => {
    available = false;
    const next = pending.then(load);
    pending = next.catch(() => undefined);
    return next;
  };

  const start = async () => {
    if (s.oss) oss = await startOss(alias, s.oss);
    endpoint = await listen(
      s.port,
      (req, res) => {
        void track(handle(req, res)).catch(() => res.destroy());
      },
      alias,
    );
    ctx.urls.set(alias, endpoint.url);
    await reload();
    if (!options.watch) return;
    const paths = new Set(
      iac.functions!.map((fn) => path.resolve(path.dirname(s.file), fn.code!.path)),
    );
    if (s.config) paths.add(s.config);
    for (const file of paths) {
      const directory = fs.statSync(file).isDirectory();
      const schedule = () => {
        clearTimeout(debounce);
        debounce = setTimeout(() => void reload().catch(() => undefined), 100);
      };
      const watcher = fs.watch(
        directory ? file : path.dirname(file),
        { recursive: directory },
        (_, name) => {
          if (
            !name ||
            (directory
              ? !/(^|[/\\])(\.git|node_modules|\.serverlessinsight)([/\\]|$)/.test(name)
              : name === path.basename(file))
          )
            schedule();
        },
      );
      watcher.on('error', () => {
        available = false;
        emit('watch-error', { service: alias });
      });
      watchers.push(watcher);
    }
  };

  const schedule = () => {
    timerStop = scheduleLocalTimers(
      iac,
      (_, fn, name, payload) =>
        track(
          (async () => {
            const trace = span(fn, 'timer');
            try {
              await execute(
                fn,
                buildTimerEvent(provider, name, payload),
                buildLocalContext(provider, iac, fn, trace.id),
              );
              trace.finish(200);
            } catch (error) {
              trace.finish(statusFor(error), stopped ? 'incomplete' : 'error');
            }
          })(),
        ),
      (fn) => span(fn, 'timer').finish(0, 'missed'),
    );
  };

  const stop = async () => {
    stopped = true;
    available = false;
    clearTimeout(debounce);
    timerStop?.();
    watchers.forEach((w) => w.close());
    const closing = [endpoint?.close(), oss?.close()];
    await pending;
    try {
      await clear();
    } finally {
      await Promise.allSettled([...inFlight, ...closing]);
    }
  };
  return {
    start,
    schedule,
    inspect,
    reload,
    reset: async () => {
      oss?.reset();
      await reload();
    },
    stop,
    interrupt: () => {
      stopped = true;
      available = false;
      for (const slot of slots.values()) slot.interrupt();
    },
  };
};
