# Run a local application with multiple services

Use a workspace to run existing service files together. A workspace is input to `si local` only. Deploy each service with its own file.

## Try the sample

Run these commands from the repository root with a current Node.js installation.

```sh
npm ci
npm run build
cd samples/local-workspace
node ../../dist/src/commands/index.js local check --json
node ../../dist/src/commands/index.js local
```

With the built CLI installed, run `si local` in [the sample directory](../samples/local-workspace/serverlessinsight.workspace.yml). Copy the printed orders URL into `ORDERS_URL` in a second terminal.

```sh
curl "$ORDERS_URL/health"
curl "$ORDERS_URL/orders" -H 'content-type: application/json' -d '{"id":"one","quantity":2}'
```

The FC3 gateway calls the SCF inventory service, which calls veFaaS pricing. Each function key is `api`. Expect price 34, the three service names in order and `created: true`. Repeat the POST to see `created: false`. The synthetic inventory bucket keeps the original record. Every three seconds the orders timer increments the warm worker's health counter. Stop the session with Ctrl+C.

## File selection and routing

Without `-f`, the CLI looks for `serverlessinsight.workspace.yml` in the working directory before probing single-service files. An explicit `-f` wins, including a custom workspace filename with a top-level `services` mapping. Plain single-service invocations retain their existing port, context, static sites and working-directory rules. The new check, JSON, mode and strict-runtime options select the session engine even with a single service. This engine supports Node function services and rejects provider, region or connected configuration overrides. It does not serve static websites.

| Field under `services.<alias>` | Meaning |
| --- | --- |
| `file` | Required service file relative to the workspace. Code paths are relative to this service file. A ZIP is unpacked in private temporary storage. |
| `dependsOn` | Start these aliases first. Missing dependencies, cycles, duplicate keys and conflicting fixed ports fail validation. |
| `env` | String overrides for this service. Bind `${services.inventory.url}` only to a declared dependency. `${ctx.stage}` uses the selected stage. |
| `port` | Optional positive port. The default 0 asks the OS to bind a free loopback port. |
| `config`, `include` | Offline JSON input relative to the workspace, plus explicitly selected keys. Environment references to `${config_sets.SET.KEY}` select their keys automatically. |
| `oss` | A string map of seed keys and values for a private, in-memory bucket. Reference its endpoint using `${oss.url}`. |
| `image` | Optional locally available Node image, such as `node:20-slim`. Choose an immutable digest for repeatable image identity. |

Each alias owns a listener on `127.0.0.1`. Use `/si_functions/<key>/<path>` or `/si_events/<key>/<path>`. Without `--strict-prefix`, a matching gateway or a sole function without a gateway also accepts the ordinary path. Prefix downstream calls too when strict mode is enabled. Alias URLs are base URLs. SCF function URLs, FC3 built-in HTTP triggers, FC3 gateway events and veFaaS events use distinct shapes. IAM checks, quotas and cloud network policy are outside the simulation.

## Runtime and configuration

The default `--mode warm` keeps one process per function. Concurrent invocations beyond that limit get 429. `--mode cold` retires each process after a single call. Startup imports each handler to verify readiness, including the first cold instance. A timeout returns 504 and retires that process. A later call loads a new instance. Code changes refresh only the affected service. Use `--no-watch` to disable automatic reloads. Restart for YAML topology changes. Host mode reports the installed Node version. `--strict-runtime` rejects a different major version. Container mode verifies the actual major version and uses Docker with pulling disabled, a read-only code mount and no network. Only standalone services and leaf functions without network bindings can run in that mode.

Use trusted code only. Host children run with function and workspace variables, synthetic FC credentials and a private configuration path. Host code can still access your filesystem and network. The session engine never forwards an unsupported operation to a cloud endpoint. Use only loopback endpoints and synthetic credentials in application code. The offline check reads declarations, the entry module and its adjacent dependency manifest. Its SDK findings cover literal imports and simple calls on `client` or `oss`. Dynamic calls and archives are unknown. It never executes the application or resolves remote configuration. A clean report cannot guarantee that arbitrary code is offline.

A synthetic config file for `include: [store.marker]` can contain the following JSON.

```json
{
  "stage": "default",
  "entries": [
    {
      "key": "store.marker",
      "value": "preview",
      "secret": false,
      "source": { "scope": "stage", "name": "store", "versionNumber": 1 }
    }
  ]
}
```

The CLI passes the selected snapshot as `SI_LOCAL_CONFIG_FILE`. Older Adapter versions can use `createConfigSet({localFilePath: process.env.SI_LOCAL_CONFIG_FILE})`. The identity covers the service, stage, projected keys and all source names, scopes and versions. Advance a source version whenever its values change. Refresh retires the previous worker and projection before reading the next snapshot. Missing keys, invalid input and stage mismatch leave the service unavailable until a successful refresh. Session teardown removes generated snapshots and extracted archives. Store input files outside version control.

## Object API support

| Operation | OSS via ali-oss 6.23.0 | COS | TOS |
| --- | --- | --- | --- |
| Put, get, delete, missing key | Tested locally, including binary bytes | Unsupported | Unsupported |
| List | Prefix and max-keys, first page only | Unsupported | Unsupported |
| Range, copy, multipart, ACL, signing validation | Unsupported | Unsupported | Unsupported |
| Seed and reset | Per-service in-memory map | Unsupported | Unsupported |

For an unmodified `ali-oss` client use `{endpoint: process.env.STORAGE, cname: true, secure: false, bucket: 'si-local', accessKeyId: 'local', accessKeySecret: 'local'}` with `STORAGE` bound to `${oss.url}`. Missing objects return 404. Unsupported methods and subresources return 501. These checks provide local fixture evidence only.

## Automation and evidence

`si local --json` emits version 1 newline-delimited JSON. Wait for `ready` before sending traffic. Read URLs, actual Node versions and declared runtimes from `services`. Diagnostics go to stderr. Use exit 2 for invalid plans, 3 for unmet runtime or configuration requirements, and 4 for execution or cleanup failures. Handler errors are HTTP responses while the session is running. Use `disposed.ok` to check shutdown. The command makes no remote uploads.

```js
const { createLocalSession } = require('@geek-fun/serverlessinsight');
const session = createLocalSession({
  file: 'serverlessinsight.workspace.yml',
  stage: 'preview',
  mode: 'warm',
  onRecord: (record) => process.stdout.write(JSON.stringify(record) + '\n'),
});
try {
  await session.start();
  await session.ready();
  const response = await session.invoke('orders', '/health');
  console.error(response.status, session.inspect().state);
  await session.refresh('pricing');
  await session.reset();
} finally {
  await session.dispose();
}
```

An optional `AbortSignal` cancels startup or stops the session. `startupTimeoutMs` bounds readiness. `reset()` reloads workers and restores bucket seeds. The endpoint URLs stay stable. Disposal is idempotent.

Forward `x-si-trace-id` and `x-si-parent-id` from the incoming event on downstream requests. The receiver accepts a parent only while that span is active in the same session. Join on origin, session ID, trace ID and span ID. Use the provider request ID for the local span ID. `codeId` hashes the loaded entry module, `revision` tracks service reloads, and `configId` identifies the source projection. Payloads, cookies, raw headers, credentials, stack traces and application output are excluded. A stopped invocation is incomplete. A timer tick skipped during a previous run is missed.

[The versioned evidence fixture](../tests/fixtures/local-workspace/evidence-v1.json) contains a successful chain, a downstream handler failure with upstream 503s, a missed timer and a separate trace with the inventory span omitted. The absent hop stays unknown. Regenerate these synthetic cases from the repository root with `node scripts/localWorkspaceProfiles.mjs evidence > evidence.json`. Timestamps, IDs and durations vary. Local evidence makes no claim about production.

## Reproduce the optional profiles

Install Hono, mysql2 and the locally packed Adapter into an isolated directory. The framework profile needs the Adapter with the Local 1.0 event contracts and session configuration support. Docker profiles require the named images to be available locally. No image is pulled automatically.

```sh
npm run build
PROFILE_DIR=$(mktemp -d)
npm install --prefix "$PROFILE_DIR" --ignore-scripts hono@4.13.13 mysql2@3.24.4 "$ADAPTER_TARBALL"
node scripts/localWorkspaceProfiles.mjs framework "$PROFILE_DIR"
node scripts/localWorkspaceProfiles.mjs pinned
node scripts/localWorkspaceProfiles.mjs mysql "$PROFILE_DIR"
```

The framework profile runs all three handlers using Hono, including the gateway, heartbeat, scoped config and repeated order. The pinned profile checks `node:20-slim` and a missing image. The MySQL profile runs `mysql:8.4` with temporary storage and verifies one persisted row across retries. The script owns and removes its test container.
