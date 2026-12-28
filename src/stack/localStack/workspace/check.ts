import fs from 'node:fs';
import path from 'node:path';

import { describeService, Service } from './plan';

const packages = ['ali-oss', 'cos-nodejs-sdk-v5', '@volcengine/tos-sdk'];
const operations = ['put', 'get', 'list', 'delete'];

// This is an advisory scan of declarations and literal calls in entry modules.
// Never import application packages or execute a bundler during preflight.
export const checkService = (s: Service) => {
  const findings: {
    file: string;
    capability: string;
    support: string;
    reason: string;
    nextAction: string;
  }[] = [];
  const report = (
    file: string,
    capability: string,
    support: string,
    reason: string,
    nextAction: string,
  ) => {
    findings.push({ file: path.basename(file), capability, support, reason, nextAction });
  };
  const inspected = new Set<string>();
  for (const fn of s.iac.functions!) {
    const code = fn.code!;
    const location = path.resolve(path.dirname(s.file), code.path);
    if (location.endsWith('.zip')) {
      report(location, fn.key, 'unknown', 'ARCHIVE_NOT_INSPECTED', 'CHECK_UNPACKED_SOURCE');
      continue;
    }
    const root = fs.statSync(location).isDirectory() ? location : path.dirname(location);
    const entry = path.resolve(root, code.handler.slice(0, code.handler.lastIndexOf('.')));
    const module = [entry, entry + '.js', entry + '.cjs', entry + '.mjs'].find(
      (file) => fs.existsSync(file) && fs.statSync(file).isFile(),
    );
    if (!module) {
      report(s.file, fn.key, 'unknown', 'ENTRY_NOT_FOUND', 'CHECK_HANDLER_PATH');
      continue;
    }
    if (inspected.has(module)) continue;
    inspected.add(module);
    const manifest = path.join(root, 'package.json');
    let deps: Record<string, unknown> = {};
    if (fs.existsSync(manifest)) {
      try {
        deps = JSON.parse(fs.readFileSync(manifest, 'utf8')).dependencies ?? {};
      } catch {
        report(manifest, 'dependencies', 'unknown', 'INVALID_MANIFEST', 'CHECK_PACKAGE_JSON');
      }
    }
    const text = fs.readFileSync(module, 'utf8');
    const dynamic = /\b(?:import|require)\s*\(\s*(?!['"\s])|\b\w+\s*\[[^\]]+\]\s*\(/.test(text);
    if (dynamic)
      report(module, 'dynamic-call', 'unknown', 'DYNAMIC_EXPRESSION', 'VERIFY_CALLS_OFFLINE');
    for (const pkg of packages) {
      const direct = text.includes("'" + pkg + "'") || text.includes('"' + pkg + '"');
      if (!direct && !Object.hasOwn(deps, pkg)) continue;
      if (pkg !== 'ali-oss' || !s.oss) {
        report(
          direct ? module : manifest,
          pkg,
          'unsupported',
          'NO_LOCAL_ENDPOINT',
          'BIND_LOCAL_DEPENDENCY',
        );
        continue;
      }
      report(
        direct ? module : manifest,
        pkg,
        'partial',
        'LIMITED_OBJECT_API',
        'USE_LOCAL_CNAME_ENDPOINT',
      );
      for (const [, method] of text.matchAll(/\b(?:client|oss)\.(\w+)\s*\(/gi)) {
        const supported = operations.includes(method);
        report(
          module,
          supported ? pkg + '.' + method : pkg + '.other',
          supported ? 'supported' : 'unsupported',
          supported ? 'LOCAL_OBJECT_API' : 'UNSUPPORTED_OPERATION',
          supported ? 'TEST_LOCAL_ENDPOINT' : 'CHECK_OPERATION_MATRIX',
        );
      }
    }
  }
  return { ...describeService(s), findings };
};
