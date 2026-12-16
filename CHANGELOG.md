# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.9.11] - 2026-12-15

### Added

- `${config_sets.<set>.<key>}` references now resolve securely at deploy time: secrets
  are fetched from SI SaaS, injected into function environments and database passwords,
  and never appear in YAML, state, diffs or deployment events. Existing `${vars.*}` and
  `${stages.*}` concatenation keeps working
  ([#312](https://github.com/geek-fun/serverlessinsight/pull/312)).
- New `si config` command group (`list`/`set`/`versions`/`release`/`tag`/`delete`) manages
  config sets from the terminal; values are entered via hidden prompt or stdin, never as
  a command-line flag ([#312](https://github.com/geek-fun/serverlessinsight/pull/312)).
- Deployments now inject `SI_CONFIG_TOKEN` and `SI_CONSOLE_URL`, so function code can
  read configuration snapshots at runtime through `@geek-fun/serverless-adapter/config`
  — config changes take effect on the next snapshot fetch without redeploying
  ([#312](https://github.com/geek-fun/serverlessinsight/pull/312)).
- `si local` writes the resolved config snapshot to `.serverlessinsight/local-config.json`
  for local consumption by the runtime SDK
  ([#312](https://github.com/geek-fun/serverlessinsight/pull/312)).

### Changed

- Deployment events follow a versioned v2 protocol: deterministic ordering with
  status-anchored timeline summaries, and queued batches now survive shutdown and replay
  safely ([#318](https://github.com/geek-fun/serverlessinsight/pull/318)).

### Fixed

- Report-style command output prints as a single block instead of interleaved lines
  ([#317](https://github.com/geek-fun/serverlessinsight/pull/317)).
- `si migrate` reads the YAML skeleton without requiring full schema validation
  ([#316](https://github.com/geek-fun/serverlessinsight/pull/316)).

## [0.9.10] - 2026-11-19

### Added

- `si --help` text is now generated from a single command registry, so every command
  documents exactly the flags it accepts and the option surfaces stay aligned across
  commands ([#308](https://github.com/geek-fun/serverlessinsight/issues/308)).

### Fixed

- `si login` now repairs stale credential profiles automatically, and CI-injected keys
  no longer get written into the local credentials file
  ([#309](https://github.com/geek-fun/serverlessinsight/issues/309)).
- Repaired credential profiles are validated during the heal, so a broken profile can no
  longer pass with missing or malformed entries
  ([#313](https://github.com/geek-fun/serverlessinsight/pull/313)).
- English help text for the `--org` and `--line` options renders properly instead of raw
  message keys ([#307](https://github.com/geek-fun/serverlessinsight/pull/307)).

## [0.9.9] - 2026-11-18

### Added

- One `si migrate` run now migrates every stage that carries resources, instead of only
  the selected stage ([#303](https://github.com/geek-fun/serverlessinsight/pull/303)).
- Environment values flagged as secrets are redacted in captured state records
  ([#304](https://github.com/geek-fun/serverlessinsight/pull/304)).

### Fixed

- `si login` now accepts browser POST callbacks and CORS preflight requests, so logins
  that redirect through a POST complete normally
  ([#305](https://github.com/geek-fun/serverlessinsight/pull/305)).

## [0.9.8] - 2026-11-16

### ⚠️ Breaking change

- Buckets now declare custom domains through a `domains` list with per-binding
  certificate and CDN configuration, and transfer acceleration moves to the
  bucket-level `accelerate` field
  ([#279](https://github.com/geek-fun/serverlessinsight/issues/279)). The legacy
  `domain`, `website.domain`, `www_bind_apex` and per-domain `accelerate` forms
  are rejected with localized migration guidance, and existing single-domain
  state migrates in place so removed bindings cannot reappear. See the issue for
  the old-vs-new configuration mapping.

### Added

- Native TOS Bucket Store state backend for Volcengine
  ([#290](https://github.com/geek-fun/serverlessinsight/issues/290)). `BUCKET_STORE`
  now selects OSS, COS or TOS from the original YAML provider or explicit
  `storageProvider` / `storageRegion`, resolves credentials for the storage cloud
  (permanent or STS), and reuses the common remote backend for reads, writes,
  backups, automatic V3 upgrades, migration ownership and best-effort locking.
  Unsupported storage providers are still rejected explicitly. See the
  [backend matrix, permissions and concurrency limits](docs/regional-deployment-state.md#bucket-store-backend-matrix).
- Bucket domain bindings can now be fronted by CDN acceleration on Tencent COS
  ([#295](https://github.com/geek-fun/serverlessinsight/pull/295)).
- Volcengine TOS buckets now support custom domain bindings with CDN delivery
  ([#296](https://github.com/geek-fun/serverlessinsight/pull/296)).
- Functions can bind a list of custom domains, with paths merged into shared
  routes across functions
  ([#286](https://github.com/geek-fun/serverlessinsight/issues/286)).
- `si local` routes production-shaped gateway URLs without the `/SI_EVENTS/`
  prefix when exactly one trigger matches, serves buckets with an explicit
  `website` block (index document with SPA fallback), and mirrors the deployed
  aliyun gateway event contract (rebuilt Host, gateway-injected `X-Forwarded-*` /
  `X-Ca-*` metadata, path parameters); `--strict-prefix` restores prefix-only
  routing ([#298](https://github.com/geek-fun/serverlessinsight/issues/298)).
- SaaS logins pick the region interactively and derive the Console URL
  automatically (ADR-008): international and China credentials coexist as
  separate profiles, `whoami` lists all profiles and logout targets the active
  one.
- `si plan` renders array-valued attribute changes as per-entry structural
  diffs: unchanged entries are omitted, the parent line carries a `(+N / -M)`
  tally, and each added/removed entry gets its own line
  ([#300](https://github.com/geek-fun/serverlessinsight/pull/300)).

### Fixed

- SaaS state operations verify CLI credentials before routing, failing with a
  clear error instead of sending operations down the wrong line.
- Volcengine CDN configuration options now match the `UpdateCdnConfig` API.
- CDN delivery reconciles DNS records by value-matched ownership, and omitted
  CDN options no longer produce phantom deployment changes
  ([#296](https://github.com/geek-fun/serverlessinsight/pull/296)).
- Corrected the state scope protocol referenced in SaaS regional error messages.

## [0.9.7] - 2026-11-06

### Fixed

- Restore Bucket Store lock compatibility with OSS and COS buckets that have
  versioning enabled or suspended. Locks use ordinary writes followed by
  ownership verification, without requiring bucket-versioning read permission
  or conditional creation. Bucket locking remains best-effort: serialize all
  mutating commands sharing a bucket/key, including different stages, providers
  and regions. See the [known concurrency limitation](docs/state-locking.md#known-issues-bucket-store-concurrency).

## [0.9.6] - 2026-11-05

### Changed

- Whole template references in string-capable scalar maps (`environment`,
  `vars`, `stages` and `tags`) now preserve string results instead of inferring
  numbers or booleans. For example, references resolving to `"00123"` and
  `"false"` now retain those strings rather than becoming `123` and `false`.
  Consumers of parsed scalar maps should update their type expectations.
  Numeric and boolean YAML literals keep their types; references in typed
  fields such as `memory`, `timeout` and `log` still infer the required type.

### Fixed

- Preserve template results for string fields such as certificate IDs,
  including leading zeros and long numeric strings, so valid configurations
  pass resolved configuration validation without losing their original values.

## [0.9.5] - 2026-11-05

### Changed

- Deployment state is now isolated per stage/provider/region: the first
  deploy/destroy/migrate upgrades the legacy state file in place to a V4
  aggregate (original backup kept), so deploying to a second region or
  provider no longer touches another deployment's resources
  ([#280](https://github.com/geek-fun/serverlessinsight/issues/280)). CLI
  versions older than this release refuse the upgraded state — upgrade all
  writers together.
- SaaS deployments now require a Console with regional scope enabled (scope
  protocol 3) and fail closed with guidance against older servers
  ([#280](https://github.com/geek-fun/serverlessinsight/issues/280)).

### Added

- `--bind-unknown-region <region>` on `deploy`, `destroy` and `migrate` to
  explicitly bind legacy state entries that carry no region evidence, instead
  of letting the CLI guess where historical resources live
  ([#280](https://github.com/geek-fun/serverlessinsight/issues/280)).

### Fixed

- Console/server conflict messages (state or protocol conflicts) are now
  shown verbatim instead of a generic "HTTP Error 409"
  ([#280](https://github.com/geek-fun/serverlessinsight/issues/280)).

## [0.9.4] - 2026-10-27

### Changed

- CLI help, README examples, command references and sample guides now promote
  `si diff` as the only planning command.

### Removed

- **Breaking:** `si plan` has been removed; `si diff` is now the sole CLI
  command for previewing deployment changes
  ([#271](https://github.com/geek-fun/serverlessinsight/issues/271)). Invoking
  `si plan` fails fast with a localized error directing to `si diff` before any
  cloud or state access. Migrate by replacing the command verb — `si diff`
  accepts the same options and arguments, exit codes (`0` no changes / `2`
  changes / `1` errors) and `--json` envelope (`planVersion: 1`) as the removed
  command.

### Fixed

- Aliyun API Gateway plans now report each custom domain's binding and
  certificate fingerprint, and rewrite only the dimensions that changed.
- Certificate-only and redirect updates skip DNS verification, and removing a
  domain deletes only the bindings and DNS records si owns, leaving foreign
  records intact.
- CLI language detection now honors `SI_LANG`, normalizes `LC_ALL`/`LANG`, and
  no longer prints `chcp` errors on Linux and macOS.

## [0.9.3] - 2026-10-24

### Added

- `si local` now invokes veFaaS functions with a veFaaS-native HTTP event and fires
  `triggers.timer` schedules locally with the documented CloudEvents timer envelope,
  so veFaaS HTTP- and timer-driven handlers can be debugged without deploying
  ([#268](https://github.com/geek-fun/serverlessinsight/issues/268),
  [#261](https://github.com/geek-fun/serverlessinsight/issues/261)).
- `si local` runs Tencent SCF functions with an SCF-native invocation context and
  simulates the HTTP trigger contract si deploys (function URL delivering an
  API-Gateway-compatible event), instead of falling back to a generic non-Aliyun
  shape; unsupported contracts are reported clearly rather than silently substituted
  ([#267](https://github.com/geek-fun/serverlessinsight/issues/267)).
- Plans now enforce lifecycle ownership for what si created: removing a bucket `iam`
  policy, a bucket domain, a function HTTP trigger or custom domain, or
  `triggers.timer` from the YAML deletes the corresponding cloud resources (and their
  recorded dependents) on the next deploy instead of silently retaining them, and the
  removals show up in the plan before/after
  ([#264](https://github.com/geek-fun/serverlessinsight/issues/264)).

### Fixed

- `si plan` and `si diff` now work for Volcengine stacks.
- Deployment diffs now reflect changes made to managed resources directly in the
  cloud, restore documented defaults on update, and repair drifted dependents
  ([#264](https://github.com/geek-fun/serverlessinsight/issues/264)).
- veFaaS functions with `logEnabled` or HTTP/domain triggers no longer crash during
  planning.
- Bucket planning no longer fails when the account lacks permission to read ACL or
  CORS settings: those optional sub-config values are treated as absent, while
  identity and existence checks remain strict.
- `si local` no longer fails on non-JSON response metadata in function logs.

## [0.9.2] - 2026-10-05

### ⚠️ Breaking change

- **Generated API Gateway resource names are now collision-safe.** Aliyun apiNames
  (`agw_api` events), Volcengine route names, and Aliyun group names are produced by a
  deterministic constrained-name builder ([#221](https://github.com/geek-fun/serverlessinsight/issues/221),
  [#222](https://github.com/geek-fun/serverlessinsight/issues/222)): when a composed name exceeds the provider
  limit, the leading human-readable segments are truncated while the method/path
  discriminator is preserved, and a deterministic hash suffix guarantees distinctness.
  - Configurations whose previous names already fit their provider limit keep the
    exact same generated names.
  - Deployments affected by the historical truncation will regenerate names. Existing
    cloud APIs/routes created under old truncated names are no longer matched by
    `expectedApiNames` during updates: they become orphaned instead of adopted, so
    plans may show create operations for new names. Manually delete superseded
    gateway resources after upgrading.
- **Aliyun API Gateway groups are now per-event.** The group name includes the event
  key (`<service>-<stage>-<eventKey>-agw-group`), so multiple `API_GATEWAY` events
  under one service+stage each own their group instead of fighting over one shared
  group's ownership tag. Groups created before this change are orphaned on the next
  plan (same regeneration story as above); delete them manually after upgrading.
- **Volcengine `python3.8/v1` runtime removed.** Volcengine has retired Python 3.8
  for veFaaS (product notice). The two newer native runtime ids from
  Volcengine-maintained tooling were added: `native-python3.12/v1`,
  `native-node20/v1`.

### Added

- Schedule functions with `functions.*.triggers.timer`: a provider-agnostic si-cron
  expression (5-field, 6-field with seconds, or `@every <duration>`, interpreted in
  UTC) is translated to each provider's cron dialect (Aliyun FC3, Tencent SCF,
  Volcengine veFaaS), validated before deploy — including per-provider capability
  limits (Tencent allows at most 10 timers per function) — registered by trigger
  name in state, and drift-checked so console-side edits or deletions are detected
  and repaired on the next deploy
  ([#259](https://github.com/geek-fun/serverlessinsight/pull/259)).
- `si local` now fires `triggers.timer` schedules locally and invokes your handler
  with the provider's timer event shape, so timer-driven code can be debugged
  without deploying
  ([#259](https://github.com/geek-fun/serverlessinsight/pull/259)).
- Agent- and script-friendly CLI foundation: `--json` outputs, exported JSON Schema,
  and documented exit/error code conventions
  ([#256](https://github.com/geek-fun/serverlessinsight/pull/256)).
- Huawei Cloud FunctionGraph is now first-class in runtime compatibility checks:
  standard runtime ids map to the officially supported FunctionGraph runtimes
  (Node.js 10–20, Python 3.6/3.9/3.10/3.12, Java 8/11/17/21, Go 1.x, .NET Core 3.1),
  so literal `runtime` values validate for provider `huawei` instead of always
  failing.
- Pre-deploy semantic validation runs alongside schema validation and reports, in a
  single aggregated error set: duplicate `method+path` triggers per event,
  duplicate generated apiName/routeName within the deploy scope, dangling
  `${functions.x}` trigger backends, plus provider-conditional function-name length
  limits (Aliyun ≤ 64, Tencent ≤ 60) enforced through JSON Schema `if/then`, and
  literal-format rules for trigger paths (`^/…`), bucket names and domain hostnames.
  Template references (`${vars.x}`, …) bypass literal format rules by design.
- Samples-as-canaries: a unit test validates every `samples/*.yml` through the full
  schema + semantic validation, so sample drift fails CI instead of users.
- Fixed trigger definitions being silently unvalidated inside `events.*.triggers`
  items (the subschema lacked its object envelope), which also hid HTTP-method enums.

### Fixed

- Table schema now accepts `network.vpc_id` (the resource layer always passed it
  through) and rejects unknown keys inside `network` via `additionalProperties`.
- Schema error formatter no longer prints an empty `Allowed values:` line when the
  violating rule has no allowed values.
- Localized the BUCKET_STORE backend error message to the i18n system
  ([#222](https://github.com/geek-fun/serverlessinsight/issues/222)).

## [0.9.0] - 2026-09-11

### Added

- `si plan` — also available as the new `si diff` alias — now diffs against
  **live cloud state**: every update renders a complete live→desired,
  field-level comparison with per-field Add/Modify/Remove annotations, so
  out-of-config drift and pure-drift updates are explained instead of shown as
  empty ([#246](https://github.com/geek-fun/serverlessinsight/issues/246)).
- Drifted resources report a probe-level reason for the drift, and a failed
  live read now surfaces a warning and degrades to a drifted create instead of
  silently passing.

### Fixed

- Aliyun: deploy container-only functions that define no code payload — the
  code zip/OSS upload is skipped for container-image functions, and configs
  that define both container and code (or neither) are rejected during
  validation ([#239](https://github.com/geek-fun/serverlessinsight/issues/239)).
- Aliyun: recreated NAS mount targets bind to the normalized access-group name
  (`mnt-data`, not `/mnt/data`) and are tracked with their live domain after
  repair, so the repair succeeds on real providers and later deploys/destroys
  follow the target that actually exists
  ([#234](https://github.com/geek-fun/serverlessinsight/issues/234)).

### Documentation

- Added ADR-004 describing the plugin architecture for resource providers.

## [0.7.2] - 2026-06-26

### Fixed

- Remove misleading `-p`/`--port` flag from `si local` command. The local stack
  is a single unified HTTP server that multiplexes across all simulated cloud
  services (API Gateway, functions, buckets) — a single port flag creates false
  expectations about which service's port is being controlled.

## [0.7.1] - 2026-06-26

### Fixed

- Always set errorDocument=indexDocument and enable SupportSubDir for OSS
  static websites (#196) (#197)

### Added

- CDN integration with OSS and API Gateway CDN support (#195)
