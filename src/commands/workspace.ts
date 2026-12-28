import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { getIacLocation, logger } from '../common';
import { lang } from '../lang';
import { checkService } from '../stack/localStack/workspace/check';
import { createLocalSession } from '../stack/localStack/workspace/session';
import {
  LocalOptions,
  planWorkspace,
  problem,
  WORKSPACE_FILE,
} from '../stack/localStack/workspace/plan';
import type { RunLocalOptions } from './local';

export const findWorkspace = (file?: string) => {
  const candidate = path.resolve(file ?? WORKSPACE_FILE);
  if (!file) return fs.existsSync(candidate) ? candidate : undefined;
  if (path.basename(candidate) === WORKSPACE_FILE) return candidate;
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    try {
      if (Object.hasOwn(parse(fs.readFileSync(candidate, 'utf8')) ?? {}, 'services'))
        return candidate;
    } catch {
      return;
    }
  }
};

type Options = RunLocalOptions & {
  json?: boolean;
  mode?: 'cold' | 'warm';
  strictRuntime?: boolean;
  operation?: string;
};

export const runWorkspace = async (workspace: string | undefined, opts: Options) => {
  const write = (data: unknown) => process.stdout.write(JSON.stringify(data) + '\n');
  try {
    if (opts.operation && opts.operation !== 'check') throw problem('UNKNOWN_OPERATION');
    if (opts.provider || opts.region || opts.siApiKey || opts.org || opts.line)
      throw problem('WORKSPACE_OVERRIDE');
    const options: LocalOptions = {
      file: workspace ?? getIacLocation(opts.location),
      singleFile: !workspace,
      mode: opts.mode,
      stage: opts.stage,
      strictRuntime: opts.strictRuntime,
      strictPrefix: opts.strictPrefix,
      watch: opts.watch,
      onRecord: (record) => {
        if (opts.json) write(record);
        else if (record.type === 'service-ready')
          logger.info(
            lang.__('WORKSPACE_URL', { service: String(record.service), url: String(record.url) }),
          );
        else if (record.type === 'ready')
          logger.info(lang.__('WORKSPACE_READY', { session: record.sessionId }));
        else if (record.type === 'disposed') logger.info(lang.__('WORKSPACE_CLOSED'));
        else if (record.type === 'service-unavailable' || record.type === 'watch-error')
          logger.warn(problem('SERVICE_UNAVAILABLE', String(record.service)).message);
      },
    };
    if (opts.operation === 'check') {
      const plan = planWorkspace(options);
      write({
        version: 1,
        origin: 'local',
        type: 'plan',
        stage: plan.stage,
        mode: plan.mode,
        services: plan.services.map(checkService),
        hostNode: process.versions.node,
        restrictions: [
          'static-only',
          'handlers-not-loaded',
          'images-not-probed',
          'no-config-values-read',
        ],
      });
      return;
    }
    const session = createLocalSession(options);
    const shutdown = () => {
      process.off('SIGINT', shutdown);
      process.off('SIGTERM', shutdown);
      void session.dispose().catch(() => {
        process.exitCode = 4;
      });
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    try {
      await session.start();
    } catch (error) {
      shutdown();
      throw error;
    }
  } catch (error) {
    const failure =
      error instanceof Error && 'exitCode' in error
        ? (error as ReturnType<typeof problem>)
        : problem('WORKSPACE_FAILED', 'workspace', 4);
    if (opts.json)
      write({
        version: 1,
        origin: 'local',
        type: 'error',
        code: failure.code,
        service: failure.service,
        exitCode: failure.exitCode,
      });
    logger.error(failure.message);
    process.exitCode = failure.exitCode;
  }
};
