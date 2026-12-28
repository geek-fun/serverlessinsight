import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { LocalOptions, LocalRecord, planWorkspace, problem } from './plan';
import { createService } from './service';

export const createLocalSession = (options: LocalOptions) => {
  const plan = planWorkspace(options);
  const sessionId = randomUUID();
  const services = new Map<string, ReturnType<typeof createService>>();
  const urls = new Map<string, string>();
  const active = new Map<string, string>();
  let directory: string | undefined;
  let starting: Promise<void> | undefined;
  let closing: Promise<void> | undefined;
  let state: 'idle' | 'starting' | 'ready' | 'stopping' | 'disposed' = 'idle';
  const inspect = () => ({
    sessionId,
    stage: plan.stage,
    mode: plan.mode,
    state,
    services: [...services.values()].map((s) => s.inspect()),
    restrictions: [
      'local-only',
      'synthetic-credentials',
      'one-in-flight-per-function',
      'host-code-requires-trust',
    ],
  });
  const emit = (type: string, data: Record<string, unknown>) => {
    const record: LocalRecord = {
      version: 1,
      origin: 'local',
      type,
      sessionId,
      timestamp: new Date().toISOString(),
      stage: plan.stage,
      mode: plan.mode,
      ...data,
    };
    options.onRecord?.(record);
  };
  const interrupt = () => {
    state = 'stopping';
    services.forEach((s) => s.interrupt());
  };
  const cleanup = async () => {
    options.signal?.removeEventListener('abort', abort);
    let ok = true;
    for (const service of [...services.values()].reverse()) {
      try {
        await service.stop();
      } catch {
        ok = false;
      }
    }
    if (directory) fs.rmSync(directory, { force: true, recursive: true });
    state = 'disposed';
    emit('disposed', { ok });
    if (!ok) throw problem('CLEANUP_FAILED', 'workspace', 4);
  };
  const dispose = () =>
    (closing ??= (async () => {
      interrupt();
      await starting?.catch(() => undefined);
      await cleanup();
    })());
  const abort = () => {
    void dispose().catch(() => undefined);
  };
  const launch = async () => {
    if (options.signal?.aborted || closing) throw problem('CANCELLED', 'workspace', 4);
    options.signal?.addEventListener('abort', abort, { once: true });
    state = 'starting';
    emit('starting', {});
    directory = fs.mkdtempSync(path.join(os.tmpdir(), 'si-workspace-'));
    let expired = false;
    const deadline = setTimeout(() => {
      expired = true;
      interrupt();
    }, options.startupTimeoutMs ?? 30000);
    try {
      for (const service of plan.services) {
        const runtime = createService(service, {
          options,
          directory,
          stage: plan.stage,
          urls,
          active,
          emit,
        });
        services.set(service.alias, runtime);
        await runtime.start();
        if (closing || expired) throw problem('CANCELLED', service.alias, 4);
      }
      services.forEach((s) => s.schedule());
      state = 'ready';
      emit('ready', inspect());
    } catch (error) {
      if (expired) throw problem('READINESS_TIMEOUT', 'workspace', 4);
      throw error;
    } finally {
      clearTimeout(deadline);
    }
  };
  const start = async () => {
    if (closing) throw problem('CANCELLED', 'workspace', 4);
    try {
      await (starting ??= launch());
    } catch (error) {
      await dispose();
      throw error;
    }
    return inspect();
  };
  const get = (alias: string) => {
    const service = services.get(alias);
    if (state !== 'ready' || !service) throw problem('SERVICE_UNAVAILABLE', alias, 4);
    return service;
  };
  const invoke = (alias: string, route: string, init?: RequestInit) => {
    const origin = get(alias).inspect().url!;
    const url = new URL(route, origin);
    if (url.origin !== origin) throw problem('INVALID_TARGET', alias);
    return fetch(url, { ...init, redirect: 'manual' });
  };
  const reset = async () => {
    for (const alias of services.keys()) await get(alias).reset();
  };
  return {
    start,
    ready: start,
    inspect,
    invoke,
    refresh: (alias: string) => get(alias).reload(),
    reset,
    dispose,
  };
};
