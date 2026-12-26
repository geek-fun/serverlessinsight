export const en = {
  STATE_STORAGE_PROVIDER_UNSUPPORTED:
    'State storage does not support provider {{provider}}. Configure storageProvider as aliyun (OSS), tencent (COS) or volcengine (TOS).',
  PLAN_SENSITIVE_VALUE: '(sensitive)',
  PLAN_NAS_NETWORK_REQUIRED:
    'NAS storage on {{logicalId}} needs a declared VPC network or recorded mount targets. Planning stopped before creating any resources.',
  APIGW_DOMAIN_READ_INVALID: 'Invalid domain response for: {{domainId}}',
  APIGW_DOMAIN_CERTIFICATE_UPDATED: 'Updated gateway certificate for domain: {{domain}}',
  PLAN_DRIFT_EVENT_DOMAIN:
    'Gateway domain or certificate differs from the requested configuration or is missing',
  PLAN_DRIFT_HTTP_TRIGGER: 'HTTP trigger differs from the requested configuration or is missing',
  PLAN_DRIFT_FUNCTION_DOMAIN:
    'Function domain differs from the requested configuration or is missing',

  PLAN_REPLACEMENT_REQUIRED:
    'Changes to {{fields}} on {{logicalId}} require resource replacement. Automatic replacement is not supported; explicitly migrate or recreate the resource.',
  PLAN_UPDATE_NOT_SUPPORTED:
    'Cannot update {{fields}} on {{logicalId}}: the provider update implementation does not support these fields. No changes have been applied.',
  PLAN_STATE_ONLY: '{{logicalId}} already matches the cloud; only saved intent will be updated.',

  // Validation messages
  VALIDATING_YAML: 'Validating yaml...',
  YAML_VALID: 'Yaml is valid! 🎉',
  INVALID_YAML: 'Invalid yaml: {{errors}}',
  LOG_COMMAND_INFO: 'log command info',

  // Deploy messages
  DEPLOYING_STACK: 'Deploying stack...',
  STACK_DEPLOYED: 'Stack deployed! 🎉',
  DEPLOYING_STACK_PUBLISHING_ASSETS: 'Deploying stack, publishing assets...',
  ASSETS_PUBLISHED: 'Assets published! 🎉',
  FAILED_TO_DEPLOY_STACK: 'Failed to deploy stack: {{error}}',
  CLEANING_UP_TEMPORARY_ASSETS: 'Cleaning up temporary Assets...',
  ASSETS_CLEANED_UP: 'Assets cleaned up!♻️',
  FAILED_TO_CLEANUP_ASSETS:
    "Failed to cleanup assets, it won't affect the deployment result, but to avoid potential cost, you can delete the temporary bucket : {{bucketName}}, error details:{{error}}",

  // Stack operations
  CREATING_STACK_ID: 'Creating, Stack ID: {{stackId}}',
  UPDATING_STACK_ID: 'Updating, Stack ID: {{stackId}}',
  UPDATE_COMPLETELY_SAME_STACK: 'The stack is completely the same, update SKIPPED',
  STACK_STATUS: 'stack status: {{status}}',
  UPDATE_STACK_DEPLOYING: 'Update stack: {{stackName}} deploying... ',
  STACK_UPDATE_SUCCESS: 'stackUpdate success! stackName:{{stackName}}, stackId:{{stackId}}',
  CREATE_STACK_DEPLOYING: 'Create stack: {{stackName}} deploying... ',
  CREATE_STACK_SUCCESS: 'createStack success! stackName:{{stackName}}, stackId:{{stackId}}',
  STACK_NOT_EXISTS_SKIPPED: 'Stack: {{stackName}} not exists, skipped! 🚫',
  STACK_DELETED: 'Stack: {{stackName}} deleted!🗑 ',
  STACK_DELETE_FAILED: 'Stack: {{stackName}} delete failed! ❌, error: {{error}}',
  DESTROYING_STACK: 'Destroying stack: provider: {{provider}}, region: {{region}}...',

  // Asset messages
  FOLDER_COMPRESSED_TO: 'Folder compressed to: {{zipPath}}',
  FAILED_TO_COMPRESS_FOLDER: 'Failed to compress folder: {{error}}',
  BUCKET_NOT_EXISTS_CREATING: 'Bucket: {{bucketName}} not exists, creating...',
  NO_ASSETS_TO_PUBLISH: 'No assets to publish, skipped!',
  UPLOAD_FILE_SUCCESS: 'Upload file: {{source}} to bucket: {{bucketName}} successfully!',
  NO_ASSETS_TO_CLEANUP: 'No assets to cleanup, skipped!',
  CLEANUP_FILE_SUCCESS: 'Cleanup file: {{objectKey}} from bucket: {{bucketName}} successfully!',
  CLEANUP_BUCKET_SUCCESS: 'Cleanup bucket: {{bucketName}} successfully!',

  // Variable warnings
  VARIABLE_NOT_FOUND: "Variable '{{key}}' not found in vars or parameters, using empty string",
  STAGE_VARIABLE_NOT_FOUND:
    "Stage variable '{{key}}' not found in stage '{{stage}}', using empty string",

  // Local server messages
  LOCAL_SERVER_ALREADY_RUNNING: 'localServer already running on http://localhost:{{port}}',
  LOCAL_SERVER_LISTENING: 'Local Server listening on http://localhost:{{port}}',
  LOCAL_SERVER_NOT_RUNNING: 'localServer is not running',
  LOCAL_SERVER_STOPPED: 'localServer stopped',
  LOCAL_GATEWAY_ERROR: 'Local gateway error',
  ERROR_STOPPING_LOCAL_SERVER: 'Error stopping localServer',
  RUN_LOCAL_STARTING:
    'run-local starting: stage={{stage}} debug={{debug}} watch={{watch}} strictPrefix={{strictPrefix}}',
  LOCAL_DIRECT_RESOLUTION_ENABLED:
    'Direct URL resolution enabled: production-shaped gateway URLs dispatch without the /SI_EVENTS/ prefix (aliyun)',
  LOCAL_GATEWAY_AMBIGUOUS_TRIGGERS:
    'Ambiguous gateway triggers declared by multiple events — use /SI_EVENTS/<key>/ to disambiguate: {{details}}',
  LOCAL_BUCKET_INDEX_NOT_FOUND: 'Website index document not found in bucket',
  LOCAL_BUCKET_FILE_NOT_FOUND: 'File not found in bucket',
  LOCAL_TIMER_SCHEDULED:
    "Local timer '{{triggerName}}' scheduled for function '{{functionName}}' (cron: {{cron}}, UTC)",
  LOCAL_TIMER_FIRED: "Local timer '{{triggerName}}' firing function '{{functionName}}'...",
  LOCAL_TIMER_DISABLED:
    "Local timer '{{triggerName}}' is disabled (enable: false), skipping schedule",
  LOCAL_TIMER_INVALID_CRON:
    "Local timer '{{triggerName}}' has invalid cron '{{cron}}', skipping schedule",

  // Function execution
  FUNCTION_REQUEST_RECEIVED:
    'Function request received by local server -> {{method}} {{identifier}} ',
  INVOKING_WORKER_WITH_EVENT_TYPE: 'Invoking worker with event type: {{eventType}} and context',
  WORKER_CODE_DIR: 'Worker codeDir: {{codeDir}}, handler: {{handler}}',
  FUNCTION_EXECUTION_RESULT: 'Function execution result: {{result}}',
  FUNCTION_EXECUTION_ERROR: 'Function execution error: {{error}}',
  INVOKING_FC_FUNCTION_WITH_ALIYUN_EVENT: 'Invoking FC function with Aliyun event format',

  // Event trigger
  EVENT_TRIGGER: 'Event trigger {{triggers}}, req method: {{method}}, req url{{url}}',

  // Bucket operations
  BUCKET_REQUEST_RECEIVED:
    'Bucket request received by local server -> {{method}} {{identifier}} {{url}}',
  ERROR_LISTING_DIRECTORY: 'Error listing directory: {{error}}',
  ERROR_GETTING_ALL_FILES: 'Error getting all files: {{error}}',
  ERROR_LISTING_BUCKET_FILES: 'Error listing bucket files: {{error}}',
  ERROR_READING_FILE: 'Error reading file: {{error}}',

  // Bootstrap messages
  ERROR_GENERAL: 'Error: {{error}}',
  FAILED_TO_SEND_ERROR_RESPONSE: 'Failed to send error response: {{error}}',
  RESPONSE_SENT_SUCCESSFULLY: 'Response sent successfully',
  ERROR_SENDING_RESPONSE: 'Error sending response: {{error}}',

  // Command errors
  COMMAND_FAILED: "Command '{{commandName}}' failed with error:\n{{error}}",
  STACK_TRACE: 'Stack trace:\n{{stack}}',

  // Debug/Test messages
  RESULT: 'result: {{result}}',

  // Function runner
  FUNCTION_LOG_FORMAT: '{{timestamp}} {{requestId}} [{{level}}] {{message}}',

  // Plan command messages
  PLAN_COMMAND_TENCENT_ONLY: 'Plan command is currently only supported for Tencent provider',
  GENERATING_PLAN_FOR_SCF: 'Generating plan for Tencent SCF resources...',
  GENERATING_PLAN_FOR_PROVIDER: 'Generating plan for {{provider}} resources...',
  PROVIDER_ALIYUN: 'Alibaba Cloud',
  PROVIDER_TENCENT: 'Tencent Cloud',
  DEPLOYMENT_PLAN: 'DEPLOYMENT PLAN',
  NO_CHANGES_INFRASTRUCTURE_UP_TO_DATE: 'No changes. Infrastructure is up to date.',
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  NO_CHANGE: 'NO CHANGE',
  RESOURCES_TO_BE_CREATED: 'Resources to be created',
  RESOURCES_TO_BE_UPDATED: 'Resources to be updated',
  RESOURCES_TO_BE_DELETED: 'Resources to be deleted',
  RESOURCES_UNCHANGED: 'Resources unchanged',
  DRIFTED: 'DRIFTED',
  REMOTE_CONFIG_DIFFERS: 'Remote configuration differs from state',
  CHANGES: 'Changes',
  PLAN: 'Plan',
  TO_CREATE: 'to create',
  TO_UPDATE: 'to update',
  TO_DELETE: 'to delete',
  UNCHANGED: 'unchanged',
  ACTIONS: 'action(s)',
  GENERATING_PLAN: 'Generating deployment plan...',
  PLAN_GENERATED: 'Plan generated with',
  EXECUTING_PLAN: 'Executing deployment plan...',
  DEPLOY_CONFIRMATION: 'Do you want to perform these actions? (yes/no): ',
  DEPLOY_CANCELLED: 'Deployment cancelled.',
  PLAN_WILL_CREATE: 'will be created',
  PLAN_WILL_UPDATE: 'will be updated in-place',
  PLAN_WILL_DESTROY: 'will be destroyed',
  PLAN_WILL_RECREATE: 'will be recreated',
  PLAN_NO_CHANGES: 'no changes',
  PLAN_HEADER: 'ServerlessInsight will perform the following actions:',
  PLAN_SUMMARY:
    'Plan: {{addCount}} add, {{modifyCount}} modify, {{removeCount}} remove, {{recreateCount}} recreate, {{unchangedCount}} unchanged.',
  PLAN_UNCHANGED_ATTRS: '({{count}} unchanged attributes hidden)',
  PLAN_COMPUTED_VALUE: '(known after deploy)',
  PLAN_ARRAY_ENTRY_SUMMARY: '(+{{added}} / -{{removed}})',
  PLAN_REVERT_ANNOTATION: '(changed in the cloud, will be restored to config)',
  PLAN_DRIFTED_MARKER: '(drifted — cloud changed outside of this config, will be reconciled)',
  PLAN_LIVE_READ_FAILED: 'Failed to read live state for {{logicalId}}; planning stopped: {{error}}',
  PLAN_DRIFT_ROLE_MISSING: 'IAM role missing in the cloud',
  PLAN_DRIFT_ROLE_POLICY: 'IAM role policy changed in the cloud',
  PLAN_DRIFT_LOGSTORE: 'function log resources changed in the cloud',
  PLAN_DRIFT_SG_RULES: 'security group rules changed in the cloud',
  PLAN_DRIFT_NAS_MOUNT: 'NAS mount target deleted in the cloud',
  PLAN_DRIFT_TLS_TOPIC: 'log topic configuration changed in the cloud',
  PLAN_DRIFT_CLS_TOPIC: 'log topic configuration changed in the cloud',
  PLAN_DRIFT_TRIGGERS: 'API triggers changed in the cloud',
  RESOURCE_EXISTS_NOT_OWNED:
    '{{resourceType}} {{resourceName}} already exists in provider but is not owned by this stack (missing {{tagKey}} tag). Refusing to create — resolve manually.',
  RESOURCE_EXISTS_NOT_OWNED_ADOPT:
    '{{resourceType}} {{resourceName}} already exists in provider but is not owned by this stack (missing {{tagKey}} tag). Refusing to adopt — resolve manually.',
  TABLESTORE_EXISTS_UNVERIFIABLE:
    'Table {{tableName}} already exists in provider but ownership cannot be verified (Tablestore does not support table-level tags). Refusing to adopt — resolve manually.',
  TABLESTORE_EXISTS_UNVERIFIABLE_PROBE:
    'Table {{tableName}} already exists in provider but ownership cannot be verified (no table-level tags). Refusing to adopt — resolve manually.',
  TAINTED_RECOVERY_SKIP_CREATE:
    '{{resourceType}} {{resourceName}} already exists in provider (tainted recovery), skipping create and refreshing state',
  OWNERSHIP_VERIFYING:
    '{{resourceType}} {{resourceName}} already exists in provider, verifying ownership tag before adopting',

  // TDSQL-C database messages
  TDSQL_CLUSTER_CREATION_INITIATED: 'TDSQL-C cluster creation initiated',
  TDSQL_CLUSTER_CREATION_FAILED: 'Failed to create TDSQL-C cluster',
  TDSQL_CLUSTER_NO_ID_RETURNED: 'Failed to create TDSQL-C cluster: No cluster ID returned',
  TDSQL_CLUSTER_READY: 'TDSQL-C cluster is ready: {{clusterId}}',
  TDSQL_CLUSTER_ERROR_STATE: 'TDSQL-C cluster is in error state: {{status}}',
  TDSQL_CLUSTER_WAITING:
    'Waiting for TDSQL-C cluster to be ready: {{clusterId}} (status: {{status}})',
  TDSQL_CLUSTER_TIMEOUT_READY: 'Timeout waiting for TDSQL-C cluster to be ready: {{clusterId}}',
  TDSQL_CLUSTER_NOT_FOUND: 'TDSQL-C cluster not found: {{clusterId}}',
  TDSQL_CLUSTER_GET_FAILED: 'Failed to get TDSQL-C cluster',
  TDSQL_CLUSTER_UPDATED: 'TDSQL-C cluster updated: {{clusterId}}',
  TDSQL_CLUSTER_UPDATE_FAILED: 'Failed to update TDSQL-C cluster',
  TDSQL_CLUSTER_DELETION_INITIATED: 'TDSQL-C cluster deletion initiated: {{clusterId}}',
  TDSQL_CLUSTER_DELETED: 'TDSQL-C cluster deleted: {{clusterId}}',
  TDSQL_CLUSTER_DELETE_FAILED: 'Failed to delete TDSQL-C cluster',
  TDSQL_CLUSTER_BEING_DELETED: 'TDSQL-C cluster is being deleted: {{clusterId}}',
  TDSQL_CLUSTER_WAITING_DELETE:
    'Waiting for TDSQL-C cluster to be deleted: {{clusterId}} (status: {{status}})',
  TDSQL_CLUSTER_TIMEOUT_DELETE: 'Timeout waiting for TDSQL-C cluster to be deleted: {{clusterId}}',

  // RDS database messages
  RDS_INSTANCE_CREATION_INITIATED: 'RDS instance creation initiated',
  RDS_INSTANCE_CREATION_FAILED: 'Failed to create RDS instance: {{error}}',
  RDS_INSTANCE_NO_ID_RETURNED: 'Failed to create RDS instance: No instance ID returned',
  RDS_INSTANCE_READY: 'RDS instance is ready: {{instanceId}}',
  RDS_INSTANCE_ERROR_STATE: 'RDS instance is in error state: {{status}}',
  RDS_INSTANCE_WAITING: 'Waiting for RDS instance to be ready: {{instanceId}} (status: {{status}})',
  RDS_INSTANCE_TIMEOUT_READY: 'Timeout waiting for RDS instance to be ready: {{instanceId}}',
  RDS_INSTANCE_NOT_FOUND: 'RDS instance not found: {{instanceId}}',
  RDS_INSTANCE_GET_FAILED: 'Failed to get RDS instance: {{error}}',
  RDS_INSTANCE_UPDATED: 'RDS instance updated: {{instanceId}}',
  RDS_INSTANCE_UPDATE_FAILED: 'Failed to update RDS instance: {{error}}',
  RDS_INSTANCE_DELETION_INITIATED: 'RDS instance deletion initiated: {{instanceId}}',
  RDS_INSTANCE_DELETED: 'RDS instance deleted: {{instanceId}}',
  RDS_INSTANCE_DELETE_FAILED: 'Failed to delete RDS instance: {{error}}',
  RDS_INSTANCE_WAITING_DELETE: 'Waiting for RDS instance to be deleted: {{instanceId}}',
  RDS_INSTANCE_TIMEOUT_DELETE: 'Timeout waiting for RDS instance to be deleted: {{instanceId}}',

  // Elasticsearch Serverless messages
  ES_APP_CREATION_INITIATED: 'Elasticsearch serverless app creation initiated',
  ES_APP_CREATION_FAILED: 'Failed to create Elasticsearch serverless app: {{error}}',
  ES_APP_NO_ID_RETURNED: 'Failed to create Elasticsearch serverless app: No app ID returned',
  ES_APP_READY: 'Elasticsearch serverless app is ready: {{appId}}',
  ES_APP_ERROR_STATE: 'Elasticsearch serverless app is in error state: {{status}}',
  ES_APP_WAITING:
    'Waiting for Elasticsearch serverless app to be ready: {{appId}} (status: {{status}})',
  ES_APP_TIMEOUT_READY: 'Timeout waiting for Elasticsearch serverless app to be ready: {{appId}}',
  ES_APP_NOT_FOUND: 'Elasticsearch serverless app not found: {{appId}}',
  ES_APP_GET_FAILED: 'Failed to get Elasticsearch serverless app: {{error}}',
  ES_APP_UPDATED: 'Elasticsearch serverless app updated: {{appName}}',
  ES_APP_UPDATE_FAILED: 'Failed to update Elasticsearch serverless app: {{error}}',
  ES_APP_DELETION_INITIATED: 'Elasticsearch serverless app deletion initiated: {{appName}}',
  ES_APP_DELETED: 'Elasticsearch serverless app deleted: {{appName}}',
  ES_APP_DELETE_FAILED: 'Failed to delete Elasticsearch serverless app: {{error}}',
  ES_APP_WAITING_DELETE: 'Waiting for Elasticsearch serverless app to be deleted: {{appName}}',
  ES_APP_TIMEOUT_DELETE:
    'Timeout waiting for Elasticsearch serverless app to be deleted: {{appName}}',

  // Tencent Elasticsearch Serverless messages
  TENCENT_ES_SPACE_CREATION_INITIATED: 'Tencent ES serverless space creation initiated',
  TENCENT_ES_SPACE_CREATION_FAILED: 'Failed to create Tencent ES serverless space: {{error}}',
  TENCENT_ES_SPACE_NO_ID_RETURNED:
    'Failed to create Tencent ES serverless space: No space ID returned',
  TENCENT_ES_SPACE_READY: 'Tencent ES serverless space is ready: {{spaceId}}',
  TENCENT_ES_SPACE_ERROR_STATE: 'Tencent ES serverless space is in error state: {{status}}',
  TENCENT_ES_SPACE_WAITING:
    'Waiting for Tencent ES serverless space to be ready: {{spaceId}} (status: {{status}})',
  TENCENT_ES_SPACE_TIMEOUT_READY:
    'Timeout waiting for Tencent ES serverless space to be ready: {{spaceId}}',
  TENCENT_ES_SPACE_NOT_FOUND: 'Tencent ES serverless space not found: {{spaceId}}',
  TENCENT_ES_SPACE_GET_FAILED: 'Failed to get Tencent ES serverless space: {{error}}',
  TENCENT_ES_SPACE_UPDATED: 'Tencent ES serverless space updated: {{spaceId}}',
  TENCENT_ES_SPACE_UPDATE_FAILED: 'Failed to update Tencent ES serverless space: {{error}}',
  TENCENT_ES_SPACE_DELETION_INITIATED:
    'Tencent ES serverless space deletion initiated: {{spaceId}}',
  TENCENT_ES_SPACE_DELETED: 'Tencent ES serverless space deleted: {{spaceId}}',
  TENCENT_ES_SPACE_DELETE_FAILED: 'Failed to delete Tencent ES serverless space: {{error}}',
  TENCENT_ES_SPACE_WAITING_DELETE:
    'Waiting for Tencent ES serverless space to be deleted: {{spaceId}}',
  TENCENT_ES_SPACE_TIMEOUT_DELETE:
    'Timeout waiting for Tencent ES serverless space to be deleted: {{spaceId}}',

  // Partial failure messages
  PARTIAL_DEPLOYMENT_FAILURE:
    '⚠️  PARTIAL DEPLOYMENT FAILURE: {{successCount}} resource(s) succeeded, but {{failedResource}} failed.',
  PARTIAL_FAILURE_STATE_SAVED:
    'State has been saved for successfully deployed resources. Run deploy again to retry failed resources.',
  PARTIAL_FAILURE_NEXT_STEPS:
    'Next steps: 1) Review the error above, 2) Fix any configuration issues, 3) Run deploy again to continue.',
  FAILED_TO_EXECUTE_ACTION: 'Failed to execute {{action}} for {{logicalId}}: {{error}}',
  STATE_PERSISTED_AFTER_OPERATION: 'State persisted after {{action}} of {{resourceId}}',

  // Lock messages
  ACQUIRING_LOCK: 'Acquiring state lock...',
  LOCK_ACQUIRED: 'Lock acquired',
  LOCK_RELEASED: '✓ Lock released',
  LOCK_WAITING:
    'State is locked by {{user}} ({{timeAgo}}). Waiting to acquire lock... (attempt {{attempt}})',
  LOCK_AUTO_RELEASED_DEAD_PROCESS:
    'Auto-releasing stale lock held by dead process (PID {{processId}} on {{hostname}}). Lock was held by {{user}} since {{acquiredAt}}.',
  FAILED_TO_RELEASE_LOCK: 'Failed to release lock',
  NO_LOCK_FOUND: 'No lock found',
  LOCK_ID_MISMATCH:
    'Lock ID mismatch. Current lock ID is {{actualId}}, but you provided {{providedId}}',
  CURRENT_LOCK_INFO: 'Current lock information:',
  FORCE_UNLOCK_WARNING:
    '\n⚠️  WARNING: Force unlocking can cause state corruption if another\noperation is still running!',
  FORCE_UNLOCK_CONFIRM: 'Are you absolutely sure? (yes/no): ',
  FORCE_UNLOCK_CANCELLED: 'Force unlock cancelled',
  SAAS_FORCE_UNLOCK_NOT_SUPPORTED:
    'Force unlock is not supported via CLI for SaaS state. Open {{consoleUrl}} in your browser and unlock the deployment from the Deployments page.',
  PLAN_COMMAND_NOT_SUPPORTED: 'Planning is not supported for this provider',

  // Lock info formatting
  LOCK_INFO_HEADER: 'Lock Info:',
  LOCK_INFO_ID: '  ID:        {{id}}',
  LOCK_INFO_HELD_BY: '  Held by:   {{user}}',
  LOCK_INFO_PROCESS: '  Process:   si {{operation}} (PID {{processId}})',
  LOCK_INFO_HOST: '  Host:      {{hostname}}',
  LOCK_INFO_ACQUIRED: '  Acquired:  {{acquiredAt}} ({{timeAgo}})',
  LOCK_INFO_OPERATION: '  Operation: {{operation}}',
  LOCK_TIME_AGO_LESS_THAN_MINUTE: 'less than a minute ago',
  LOCK_TIME_AGO_ONE_MINUTE: '1 minute ago',
  LOCK_TIME_AGO_MINUTES: '{{minutes}} minutes ago',
  LOCK_TIME_AGO_ONE_HOUR: '1 hour ago',
  LOCK_TIME_AGO_HOURS: '{{hours}} hours ago',

  // API Gateway messages
  APIGW_GROUP_FOUND_REUSING: 'Found existing API Group: {{groupName}}, will reuse it',
  APIGW_LOG_ENABLED: 'Access log enabled for API Gateway {{gatewayId}}',
  APIGW_LOG_DISABLED: 'Access log disabled for API Gateway {{gatewayId}}',
  APIGW_LOG_DISABLE_FAILED: 'Failed to disable access log for API Gateway {{gatewayId}}: {{error}}',
  SLS_LOG_CONFIG_FOREIGN:
    'Existing PROVIDER gateway log configuration points to {{slsProject}}/{{slsLogStore}}; leaving it untouched',
  SLS_LOGSTORE_WAITING: 'Waiting for SLS logstore {{project}}/{{logstore}} to be ready...',
  SHARED_SLS_PROJECT_IN_USE:
    '{{count}} logstore(s) still reference shared SLS project {{projectName}}; retaining it',
  SHARED_SLS_PROJECT_ADOPTED:
    'Adopting existing shared SLS project {{projectName}} owned by this app',
  REFRESH_CACHE_HIT: 'Refresh read cache hit: {{key}}',
  PLAN_FUNCTION_ROLE_MISSING:
    'Function {{functionName}} role {{roleName}} is missing in the provider; it will be recreated and rebound on deploy',
  PLAN_FUNCTION_ROLE_PROBE_FAILED:
    'Live role policy check for function {{functionName}} (role {{roleName}}) failed: {{error}}; planning stopped',
  PLAN_FUNCTION_NESTED_PROBE_FAILED:
    'Nested resource probe for function {{functionName}} failed: {{error}}; planning stopped',
  NESTED_LOGSTORE_RECREATED: 'Logstore {{logstoreName}} was deleted out-of-band; recreating it',
  NESTED_LOGSTORE_UPDATED:
    'Logstore {{logstoreName}} attributes drifted; updating to match si defaults',
  NESTED_TLS_TOPIC_UPDATED: 'TLS topic {{topicId}} ttl drifted; updating to match si defaults',
  NESTED_MOUNT_TARGET_RECREATED:
    'NAS mount target for file system {{fileSystemId}} was deleted out-of-band; recreating it',
  NESTED_TOPIC_RECREATED:
    'CLS topic {{topicId}} was deleted out-of-band; recreating it under the shared logset',
  NESTED_TOPIC_UPDATED: 'CLS topic {{topicId}} attributes drifted; updating to match si defaults',
  NESTED_SG_RULES_REPAIRED:
    'Security group {{securityGroupId}} rule set drifted; authorizing {{added}} and revoking {{removed}} rules',
  NESTED_INDEX_RECREATED: 'Logstore index {{logstoreName}} was deleted out-of-band; recreating it',
  PLAN_EVENT_TRIGGER_PROBE_FAILED:
    'Live trigger check for API Gateway {{eventName}} failed: {{error}}; skipping trigger drift detection for this plan',
  RAM_ROLE_MISSING_RECREATE:
    'RAM role {{roleName}} is missing in the provider; recreating it with the union of all functions that share it',
  SLS_PROJECT_FOREIGN_OWNED:
    'SLS project {{projectName}} exists but is not owned by this app; refusing to adopt',
  APIGW_LOG_CONFIG_STILL_REFERENCES_STORE:
    'Regional PROVIDER gateway log config still references {{slsLogStore}}; retaining logstore',
  APIGW_DOMAIN_BINDING_FAILED: 'Failed to bind custom domain: {{error}}',
  APIGW_DOMAIN_UNBIND_FAILED: 'Failed to unbind domain {{domain}}: {{error}}',
  APIGW_WWW_DOMAIN_UNBIND_FAILED: 'Failed to unbind www domain {{domain}}: {{error}}',
  APIGW_GROUP_APIS_CREATED_DOMAIN_FAILED:
    'API Gateway group and APIs created successfully, but domain binding failed',
  APIGW_STATE_SAVED_RETRY:
    'State has been saved. You can fix domain verification and retry deployment',
  APIGW_DOMAIN_VERIFICATION_REQUIRED:
    'Domain {{domainName}} requires ownership verification. Add DNS records as instructed above.',
  APIGW_DNS_RECORD_ADDED:
    'DNS verification record added successfully: Record={{record}}, Type={{type}}, Value={{value}}',
  APIGW_DNS_PROPAGATION_WAITING: 'Waiting for DNS propagation...',
  APIGW_DNS_PROPAGATION_CHECK:
    'Checking DNS propagation (attempt {{attempt}}/{{max}}, waiting 1 minute)...',
  APIGW_DNS_VERIFIED: 'DNS record verified successfully after {{minutes}} minute(s)',
  APIGW_DNS_CHECK_FAILED: 'DNS check attempt {{attempt}} failed: {{error}}',
  APIGW_DNS_PROPAGATION_TIMEOUT:
    'DNS record added but propagation could not be verified after 10 minutes. Proceeding anyway...',
  APIGW_DNS_VERIFICATION_FAILED: 'Failed to add DNS verification record for {{domain}}: {{error}}',
  APIGW_DNS_CHECKING_STATUS: 'Checking DNS record status...',
  APIGW_DNS_RECORD_EXISTS_POLLING:
    'DNS verification record exists (created {{minutes}} minutes ago), waiting for propagation...',
  APIGW_DNS_RECORD_EXISTS_CHECKING:
    'DNS verification record exists (created {{minutes}} minutes ago), checking status...',
  APIGW_DNS_RECORD_ACTIVE: 'DNS record is active and verified',
  APIGW_DNS_RECORD_MAY_NOT_PROPAGATED: 'DNS record exists but may not be fully propagated yet',
  APIGW_DNS_ADDING_RECORD: 'Adding DNS verification record for domain: {{domain}}',
  APIGW_DNS_RECORD_ALREADY_EXISTS: 'DNS verification record already exists for {{domain}}',
  APIGW_BINDING_DOMAIN: 'Binding custom domain: {{domain}}',
  APIGW_DOMAIN_BOUND_SUCCESS: 'Successfully bound domain: {{domain}}',
  APIGW_DOMAIN_OWNERSHIP_FAILED: 'Domain ownership verification failed for: {{domain}}',
  APIGW_ENSURING_CNAME: 'Ensuring CNAME record exists for domain: {{domain}}',
  APIGW_PUBLIC_DNS_CHECKING: 'Checking public DNS resolution for: {{domain}}',
  APIGW_PUBLIC_DNS_CHECK_ATTEMPT: 'Public DNS resolution check (attempt {{attempt}}/{{max}})...',
  APIGW_PUBLIC_DNS_RESOLVED: 'Public DNS resolution confirmed for: {{domain}}',
  APIGW_PUBLIC_DNS_TIMEOUT:
    'Public DNS resolution could not be verified for {{domain}}. Proceeding anyway...',
  APIGW_TXT_FALLBACK:
    'CNAME verification insufficient for {{domain}}, adding TXT verification record as fallback...',
  APIGW_TXT_ADDING_RECORD: 'Adding TXT verification record: RR={{rr}}, Value={{value}}',
  APIGW_TXT_RECORD_ALREADY_EXISTS: 'TXT verification record already exists: {{rr}}',
  APIGW_TXT_ADD_FAILED: 'Failed to add TXT verification record: {{error}}',
  APIGW_DOMAIN_BIND_RETRY:
    'Retrying domain binding (attempt {{attempt}}/{{max}}, waiting for DNS propagation)...',
  APIGW_DOMAIN_BIND_RETRY_FAILED: 'Domain binding retry {{attempt}} failed: {{error}}',
  APIGW_DOMAIN_BOUND_AFTER_VERIFICATION: 'Successfully bound domain after verification: {{domain}}',
  APIGW_DOMAIN_BIND_TIMEOUT_RETRY:
    'Domain binding request timed out, retrying (attempt {{attempt}}/{{max}})...',
  APIGW_DOMAIN_BIND_TIMEOUT_RETRY_FAILED:
    'Domain binding timeout retry {{attempt}} failed: {{error}}',
  APIGW_DOMAIN_BIND_TIMEOUT_ALL_FAILED:
    'Domain binding failed after {{max}} timeout retries: {{error}}',
  APIGW_DOMAIN_BIND_ALREADY_BOUND:
    'Domain {{domain}} is already bound (previous request likely succeeded), proceeding with certificate setup',
  APIGW_VERIFICATION_HEADER: 'Domain Ownership Verification Required',
  APIGW_VERIFICATION_DOMAIN: 'Domain: {{domain}}',
  APIGW_VERIFICATION_INSTRUCTIONS:
    'To verify domain ownership, add ONE of the following DNS records:',
  APIGW_VERIFICATION_OPTION1: 'Option 1: CNAME Verification',
  APIGW_VERIFICATION_OPTION2: 'Option 2: TXT Verification (Recommended)',
  APIGW_VERIFICATION_RECORD_NAME: '  Record Name: {{name}}',
  APIGW_VERIFICATION_RECORD_TYPE: '  Record Type: {{type}}',
  APIGW_VERIFICATION_RECORD_VALUE: '  Record Value: {{value}}',
  APIGW_VERIFICATION_NEXT_STEPS: 'After adding the DNS record:',
  APIGW_VERIFICATION_STEP1: '1. Wait 5-10 minutes for DNS propagation',
  APIGW_VERIFICATION_STEP2: '2. Run the deploy command again',

  // Function resource messages
  FC3_DEPENDENT_RESOURCES_TRACKED:
    'Dependent resources (SLS, RAM, Security Group, NAS) are tracked in state',
  FC3_CAN_RETRY_DEPLOYMENT:
    'You can retry deployment - the system will reuse existing dependent resources',

  // Bucket resource messages
  OSS_BUCKET_TRACKED_CAN_RETRY:
    'Bucket is tracked in state, you can retry deployment to upload files',
  OSS_DNS_CNAME_CREATED: 'Created DNS CNAME record: {{domain}} -> {{cname}}',
  OSS_DNS_CNAME_EXISTS: 'DNS CNAME record already exists: {{domain}} -> {{cname}}',
  OSS_DNS_CNAME_DELETED: 'Deleted DNS CNAME record for {{domain}}',
  OSS_DNS_CNAME_DELETE_FAILED: 'Failed to delete DNS CNAME record for {{domain}}: {{error}}',
  OSS_DNS_DOMAIN_NOT_MANAGED:
    'The domain {{domain}} is not managed by this Aliyun account. ' +
    'Please manually configure CNAME: {{domain}} -> {{cname}}',
  OSS_DNS_MANUAL_CONFIG_REQUIRED:
    'DNS operations not available. Please manually configure CNAME: {{domain}} -> {{cname}}',
  OSS_BUCKET_CNAME_NOT_SUPPORTED:
    'Bucket-level CNAME registration requires Aliyun console. ' +
    'After DNS CNAME is configured, register {{domain}} in OSS console: ' +
    'https://oss.console.aliyun.com/bucket/oss-{{region}}/{{bucket}}/domain/cname',
  OSS_BUCKET_CNAME_BOUND: 'Bound custom domain to bucket: {{domain}}',
  OSS_BUCKET_CNAME_EXISTS:
    'Custom domain already bound to bucket (verified via ListCname): {{domain}}',
  OSS_BUCKET_CNAME_CONFLICT:
    'Failed to bind custom domain {{domain}} to bucket {{bucketName}}: the domain is already ' +
    'bound to another bucket or used as an image-processing domain ({{error}}). ' +
    'Remove the conflicting binding before retrying.',
  OSS_BUCKET_CNAME_UNBOUND: 'Unbound custom domain from bucket: {{domain}}',
  OSS_BUCKET_CNAME_BIND_FAILED: 'Failed to bind bucket CNAME: {{error}}',
  OSS_BUCKET_CNAME_UNBIND_FAILED: 'Failed to unbind bucket CNAME: {{error}}',
  OSS_BUCKET_CNAME_NEED_VERIFY:
    'Domain ownership verification required. Please add TXT record in DNS console, then retry.',
  OSS_CNAME_TOKEN_CREATE_FAILED:
    'Failed to create CnameToken for domain ownership verification: {{domain}}',
  OSS_CNAME_CREATING_VERIFICATION_TOKEN: 'Creating verification token for domain: {{domain}}',
  OSS_CNAME_VERIFICATION_TOKEN_CREATED:
    'Verification token created for domain {{domain}}. TXT record: {{txtRecord}}, Token: {{token}}',
  OSS_CNAME_TXT_RECORD_CREATED:
    'Created TXT record for domain ownership verification: {{txtRecord}}',
  OSS_CNAME_TXT_RECORD_ALREADY_EXISTS: 'TXT verification record already exists: {{txtRecord}}',
  OSS_CNAME_TXT_RECORD_CREATE_FAILED:
    'Failed to create TXT record {{txtRecord}}: {{error}}. Please add manually.',
  OSS_CNAME_WAITING_FOR_VERIFICATION:
    'Waiting for domain ownership verification to propagate for: {{domain}}',
  OSS_CNAME_DNS_PROPAGATION_WAITING:
    'Waiting for TXT record DNS propagation for domain: {{domain}}',
  OSS_CNAME_DNS_PROPAGATION_CHECK:
    'Checking TXT record DNS propagation (attempt {{attempt}}/{{max}}, waiting 1 minute)...',
  OSS_CNAME_DNS_PROPAGATION_VERIFIED:
    'TXT record DNS propagation verified for domain: {{domain}} after {{minutes}} minute(s)',
  OSS_CNAME_DNS_PROPAGATION_TIMEOUT:
    'TXT record DNS propagation could not be verified after {{max}} attempts. Proceeding with binding retry anyway...',
  OSS_CNAME_DNS_CHECK_FAILED: 'TXT record DNS propagation check failed: {{error}}',
  OSS_CNAME_VERIFICATION_RETRY_FAILED:
    'Domain ownership verification pending. Please add TXT record: {{txtRecord}} and retry deployment.',
  OSS_CNAME_MANUAL_VERIFICATION_REQUIRED:
    'Manual domain ownership verification required for {{domain}}. ' +
    'Please add TXT record: {{txtRecord}} with value: {{token}}, then retry deployment.',
  OSS_VERIFICATION_HEADER: 'OSS Domain Ownership Verification Required',
  OSS_VERIFICATION_DOMAIN: 'Domain: {{domain}}',
  OSS_VERIFICATION_INSTRUCTIONS: 'To verify domain ownership, add the following TXT DNS record:',
  OSS_VERIFICATION_RECORD_NAME: '  Record Name: {{name}}',
  OSS_VERIFICATION_RECORD_TYPE: '  Record Type: TXT',
  OSS_VERIFICATION_RECORD_VALUE: '  Record Value: {{value}}',
  OSS_VERIFICATION_NEXT_STEPS: 'After adding the TXT record:',
  OSS_VERIFICATION_STEP1: '1. Wait 5-10 minutes for DNS propagation',
  OSS_VERIFICATION_STEP2: '2. Run the deploy command again',
  OSS_DNS_TXT_RECORD_DELETED: 'Deleted DNS TXT verification record for domain: {{domain}}',
  OSS_DNS_TXT_RECORD_DELETE_FAILED: 'Failed to delete DNS TXT record for {{domain}}: {{error}}',
  OSS_BUCKET_CERT_BINDING:
    'Binding SSL certificate to custom domain {{domain}} on bucket {{bucketName}}',
  OSS_BUCKET_CERT_BOUND: 'SSL certificate bound to custom domain: {{domain}}',
  OSS_CORS_RULE_ADDED: 'Added CORS rule for custom domain: {{domain}}',
  OSS_CORS_RULE_EXISTS: 'CORS rule already exists for custom domain: {{domain}}',
  OSS_CORS_RULE_ADD_FAILED: 'Failed to add CORS rule for {{domain}}: {{error}}',
  OSS_CORS_RULE_REMOVED: 'Removed CORS rule for custom domain: {{domain}}',
  OSS_CORS_RULE_REMOVE_FAILED: 'Failed to remove CORS rule for {{domain}}: {{error}}',
  OSS_BUCKET_PUBLIC_ACCESS_BLOCK_DISABLED:
    'Disabled Block Public Access for bucket: {{bucketName}}',
  OSS_BUCKET_PUBLIC_ACCESS_BLOCK_DISABLE_FAILED:
    'Failed to disable Block Public Access for bucket {{bucketName}}: {{error}}. ' +
    'You may need to manually disable Block Public Access in the Alibaba Cloud OSS Console.',
  OSS_BUCKET_EXTRANET_ENDPOINT_NOT_FOUND:
    'ExtranetEndpoint not found for bucket: {{bucketName}}. The bucket may not have public access enabled.',
  OSS_BUCKET_LOCATION_NOT_FOUND: 'Location not found for bucket: {{bucketName}}',

  // Tencent COS DNS messages
  COS_DNS_CNAME_CREATED: 'Created DNS CNAME record: {{domain}} -> {{cname}}',
  COS_DNS_CNAME_EXISTS: 'DNS CNAME record already exists: {{domain}} -> {{cname}}',
  COS_DNS_CNAME_DELETED: 'Deleted DNS CNAME record for {{domain}}',
  COS_DNS_CNAME_DELETE_FAILED: 'Failed to delete DNS CNAME record for {{domain}}: {{error}}',
  COS_DNS_DOMAIN_NOT_MANAGED:
    'The domain {{domain}} is not managed by this Tencent Cloud account. ' +
    'Please manually configure CNAME: {{domain}} -> {{cname}}',
  COS_DNS_MANUAL_CONFIG_REQUIRED:
    'DNS operations not available. Please manually configure CNAME: {{domain}} -> {{cname}}',
  COS_BUCKET_DOMAIN_BOUND: 'Bound custom domain to bucket: {{domain}}',
  COS_BUCKET_DOMAIN_BIND_FAILED: 'Failed to bind bucket domain: {{error}}',
  COS_BUCKET_DOMAIN_UNBOUND: 'Unbound custom domain from bucket: {{domain}}',
  COS_BUCKET_DOMAIN_UNBIND_FAILED: 'Failed to unbind bucket domain: {{error}}',
  COS_CORS_RULE_ADDED: 'Added CORS rule for custom domain: {{domain}}',
  COS_CORS_RULE_EXISTS: 'CORS rule already exists for custom domain: {{domain}}',
  COS_CORS_RULE_ADD_FAILED: 'Failed to add CORS rule for {{domain}}: {{error}}',
  COS_CORS_RULE_REMOVED: 'Removed CORS rule for custom domain: {{domain}}',
  COS_CORS_RULE_REMOVE_FAILED: 'Failed to remove CORS rule for {{domain}}: {{error}}',

  // Dependency graph messages
  DEPENDENCY_GRAPH_GENERATED: 'Dependency graph generated',
  EXECUTION_ORDER: 'Execution order',
  DOT_GRAPH_OUTPUT: 'DOT graph output',
  CYCLE_DETECTED: 'Circular dependency detected',

  // Generic executor messages
  CREATING_RESOURCE: 'Creating {{resourceType}}: {{name}}',
  RESOURCE_CREATED: 'Successfully created {{resourceType}}: {{name}}',
  UPDATING_RESOURCE: 'Updating {{resourceType}}: {{name}}',
  RESOURCE_UPDATED: 'Successfully updated {{resourceType}}: {{name}}',
  DELETING_RESOURCE: 'Deleting {{resourceType}}: {{name}}',
  RESOURCE_DELETED: 'Successfully deleted {{resourceType}}: {{name}}',
  NO_CHANGESForResource: 'No changes for {{logicalId}}',
  RESOURCE_DRIFTED: 'resource drifted',
  EVENT_LEGACY_QUEUE_PRESERVED:
    'Found {{count}} pre-v2 event queue file(s) without a recorded Console origin; kept for explicit recovery',
  EVENT_REPLAY_ORIGIN_MISMATCH:
    'Skipping replay of {{file}}: it was written against a different Console origin',
  EVENT_BATCH_REJECTED:
    'Server permanently rejected {{count}} queued event(s) for deployment {{deploymentId}} ({{error}}); kept locally for inspection',
  STATE_NOT_FOUND_SKIPPING: 'State not found for {{logicalId}}, skipping deletion',
  UNKNOWN_ACTION_FOR_RESOURCE: 'Unknown action: {{action}} for {{logicalId}}',
  RESOURCE_NOT_FOUND_PROVIDER: '{{resourceType}} {{name}} not found in provider, skipping deletion',

  // FC3 Resource bootstrap messages
  CREATING_BOOTSTRAP_BUCKET: 'Creating bootstrap OSS bucket: {{bucketName}}',
  UPLOADED_CODE_TO_OSS: 'Uploaded code to oss://{{bucketName}}/{{objectName}}',
  CREATING_SLS_PROJECT: 'Creating SLS project: {{projectName}}',
  CREATING_SLS_LOGSTORE: 'Creating SLS logstore: {{logstoreName}}',
  CREATING_SLS_INDEX: 'Creating SLS index for: {{logstoreName}}',
  CREATING_RAM_ROLE: 'Creating RAM role: {{roleName}}',
  CREATING_SECURITY_GROUP: 'Creating security group: {{sgName}}',
  SECURITY_GROUP_NOT_FOUND: 'Security group "{{sgName}}" not found in VPC "{{vpcId}}"',
  CREATING_NAS_ACCESS_GROUP: 'Creating NAS access group: {{accessGroupName}}',
  CREATING_NAS_ACCESS_RULE: 'Creating NAS access rule for: {{accessGroupName}}',
  CREATING_NAS_FILE_SYSTEM: 'Creating NAS file system for: {{name}}',
  CREATING_NAS_MOUNT_TARGET: 'Creating NAS mount target for: {{fileSystemId}}',
  DELETING_NAS_MOUNT_TARGET: 'Deleting NAS mount target: {{id}}',
  DELETING_NAS_FILE_SYSTEM: 'Deleting NAS file system: {{id}}',
  DELETING_NAS_ACCESS_GROUP: 'Deleting NAS access group: {{id}}',
  DELETING_SECURITY_GROUP: 'Deleting security group: {{id}}',
  DELETING_RAM_ROLE: 'Deleting RAM role: {{id}}',
  DELETING_SLS_INDEX: 'Deleting SLS index: {{id}}',
  DELETING_SLS_LOGSTORE: 'Deleting SLS logstore: {{id}}',
  UNKNOWN_RESOURCE_TYPE: 'Unknown resource type: {{type}}',
  FAILED_TO_DELETE_RESOURCE: 'Failed to delete resource {{type}}:{{id}}: {{error}}',

  // OSS Resource messages
  BINDING_CUSTOM_DOMAIN_TO_BUCKET: 'Binding custom domain {{domain}} to bucket {{bucketName}}',

  // API Gateway Resource messages
  COULD_NOT_FIND_GROUP_CREATING: 'Could not find existing group, creating new: {{error}}',
  DELETING_DNS_RECORD: 'Deleting DNS record: {{recordId}}',
  DNS_RECORD_DELETED: 'Successfully deleted DNS record: {{recordId}}',
  FAILED_TO_DELETE_DNS_RECORD: 'Failed to delete DNS record {{recordId}}: {{error}}',

  // API Gateway Types messages
  CANNOT_RESOLVE_FUNCTION_REF:
    'Cannot resolve function reference {{backendRef}}: IAC not available in context',
  FUNCTION_REF_NOT_RESOLVED: 'Function reference {{backendRef}} could not be resolved from IAC',
  RESOLVED_FUNCTION_REF:
    'Resolved function reference {{backendRef}} to function name: {{functionName}}',

  // Pre-deploy semantic validation (issue #222)
  PARSE_BACKEND_BUCKET_STORE_FIELDS_REQUIRED:
    'Backend type BUCKET_STORE requires both "bucket" and "key" fields',
  SEMANTIC_DUPLICATE_TRIGGER:
    'Duplicate trigger in event "{{eventKey}}": {{method}} {{path}} is defined more than once',
  SEMANTIC_CONTAINER_CODE_CONFLICT:
    'Function "{{fnKey}}" cannot define both "container" and "code" — they are mutually exclusive sources',
  SEMANTIC_FUNCTION_SOURCE_REQUIRED:
    'Function "{{fnKey}}" must define either "code" or "container"',
  SEMANTIC_DUPLICATE_GENERATED_API_NAME:
    'Generated API Gateway apiName "{{apiName}}" collides between "{{firstPath}}" and "{{secondPath}}" in this deployment; shorten the event name or differentiate trigger method/path',
  SEMANTIC_DUPLICATE_ROUTE_NAME:
    'Generated API Gateway route name "{{routeName}}" collides between "{{firstPath}}" and "{{secondPath}}" in this deployment; shorten the event name or differentiate trigger method/path',
  SEMANTIC_UNRESOLVED_FUNCTION_BACKEND:
    'Trigger backend "{{reference}}" in event "{{eventKey}}" does not match any function definition in the configuration',
  SEMANTIC_BACKEND_BARE_KEY:
    'Trigger backend "{{backend}}" in event "{{eventKey}}" matches function key "{{key}}", but bare backend values must be deployed function names. For template functions use the reference form "${functions.{{key}}}"',
  SEMANTIC_BACKEND_BARE_NAME:
    'Trigger backend "{{backend}}" in event "{{eventKey}}" resolves to template function "{{key}}" by name; prefer the reference form "${functions.{{key}}}"',
  EXTERNAL_FUNCTION_NOT_FOUND_VOLCENGINE:
    'Backend "{{backendRef}}" is not defined in this template and no deployed veFaaS function with that name exists in the provider. External backends must exist in the same account and region',
  EXTERNAL_FUNCTION_BACKEND:
    'Backend "{{backendRef}}" is not defined in this template; treating it as an external deployed function name',

  // Show command messages
  LOADING_STATE_FOR: 'Loading state for app: {{app}}, service: {{service}}, stage: {{stage}}...',
  NO_RESOURCES_FOUND: 'No resources found in state.',
  STATE_LOCATION: 'State location: {{location}}',
  BACKEND_REMOTE: 'Backend: Remote',
  DEPLOYED_RESOURCES: 'DEPLOYED RESOURCES',
  SUMMARY: 'SUMMARY',
  PROVIDER_LABEL: 'Provider',
  APP_LABEL: 'App',
  SERVICE_LABEL: 'Service',
  STAGE_LABEL: 'Stage',
  RESOURCES_LABEL: 'Resources',
  LAST_UPDATED_LABEL: 'Last Updated',
  LOCK_STATUS_LOCKED: 'Lock Status: LOCKED by {{user}}',
  LOCK_STATUS_UNLOCKED: 'Lock Status: UNLOCKED',
  TO_DEPLOY_RESOURCES: 'To deploy resources, run: si deploy',
  REMOTE_BACKEND_FALLBACK:
    'Remote backend configured but credentials not available. Falling back to local state.',
  FAILED_TO_LOAD_REMOTE_STATE:
    'Failed to load state from remote backend, falling back to local state: {{error}}',

  // Show command category labels
  FUNCTIONS_LABEL: 'Functions',
  API_GATEWAY_LABEL: 'API Gateway',
  STORAGE_LABEL: 'Storage',
  DATABASES_LABEL: 'Databases',
  DNS_RECORDS_LABEL: 'DNS Records',
  OTHER_RESOURCES_LABEL: 'Other Resources',

  // Show command resource output labels
  RUNTIME_LABEL: 'Runtime',
  HANDLER_LABEL: 'Handler',
  MEMORY_TIMEOUT_LABEL: 'Memory: {{memory}}MB, Timeout: {{timeout}}s',
  INTERNET_ACCESS_LABEL: 'Internet Access: {{value}}',
  API_GROUP_LABEL: 'API Group',
  SUB_DOMAIN_LABEL: 'Sub-domain',
  BASE_PATH_LABEL: 'Base Path',
  API_LABEL: 'API',
  GROUP_ID_LABEL: 'Group ID',
  BUCKET_LABEL: 'Bucket',
  REGION_LABEL: 'Region',
  ENDPOINT_LABEL: 'Endpoint',
  CUSTOM_DOMAIN_LABEL: 'Custom Domain',
  CNAME_TARGET_LABEL: 'CNAME Target',
  ENGINE_LABEL: 'Engine',
  STATUS_LABEL: 'Status',
  CNAME_LABEL: 'CNAME',

  // Time ago format
  TIME_DAYS_AGO: '{{count}} day(s) ago',
  TIME_HOURS_AGO: '{{count}} hour(s) ago',
  TIME_MINUTES_AGO: '{{count}} minute(s) ago',
  TIME_JUST_NOW: 'just now',

  // Deployer/Destroyer execution plan
  EXECUTION_PLAN_ITEM: '  - {{action}}: {{logicalId}} ({{resourceType}})',
  EXECUTION_ORDER_ITEM: '    {{index}}. {{logicalId}} ({{resourceType}}) - {{action}}',

  // Tablestore operations
  TABLE_IS_READY: 'Table {{tableName}} is ready',
  FAILED_TO_CREATE_TABLE: 'Failed to create table {{tableName}}: {{error}}',
  TABLE_CREATED_SUCCESS: 'Successfully created table {{tableName}}',
  FAILED_TO_DESCRIBE_TABLE: 'Failed to describe table {{tableName}}: {{error}}',
  FAILED_TO_UPDATE_TABLE: 'Failed to update table {{tableName}}: {{error}}',
  TABLE_UPDATED_SUCCESS: 'Successfully updated table {{tableName}}',
  TABLE_ALREADY_DELETED: 'Table {{tableName}} already deleted or does not exist',
  FAILED_TO_DELETE_TABLE: 'Failed to delete table {{tableName}}: {{error}}',
  TABLE_DELETED_SUCCESS: 'Successfully deleted table {{tableName}}',

  // ECS operations
  SKIPPING_INVALID_INGRESS_RULE: 'Skipping invalid ingress rule: {{rule}}. {{error}}',
  INGRESS_RULE_EXISTS_SKIPPING: 'Ingress rule already exists, skipping: {{rule}}',
  FAILED_TO_ADD_INGRESS_RULE: 'Failed to add ingress rule: {{rule}}. {{error}}',
  SKIPPING_INVALID_EGRESS_RULE: 'Skipping invalid egress rule: {{rule}}. {{error}}',
  EGRESS_RULE_EXISTS_SKIPPING: 'Egress rule already exists, skipping: {{rule}}',
  FAILED_TO_ADD_EGRESS_RULE: 'Failed to add egress rule: {{rule}}. {{error}}',

  // DNS error
  DNS_ERROR: 'DNS error: {{error}}',

  // RAM operations
  RAM_ROLE_ALREADY_EXISTS:
    'RAM role "{{roleName}}" already exists in cloud (state drift detected). ' +
    'Updating trust policy and reusing existing role.',
  RAM_ROLE_NOT_FOUND_IN_CLOUD:
    'RAM role "{{roleName}}" does not exist in the cloud provider. ' +
    'The role may have been deleted manually. ' +
    'To fix: remove the role from state and redeploy.',
  RAM_ROLE_DRIFT_RECOVERY_FAILED:
    'Failed to recover from RAM role state drift for "{{roleName}}": {{error}}. ' +
    'The role existed in the cloud but recovery operations failed. ' +
    'To fix: manually verify the role in the cloud console, remove it from state, and redeploy.',
  RAM_POLICY_VERSION_PRUNE_FAILED:
    'Failed to prune old policy versions for "{{policyName}}": {{error}}. ' +
    'The policy may exceed the version limit on the next update.',

  // Certificate messages
  CERT_INVALID_CONFIGURATION:
    'Certificate "{{name}}" must have either (certificate_body + private_key) or certificate_id, but not both',
  CERT_FILE_NOT_FOUND: 'Certificate file not found: {{filePath}}',
  CERT_READING_FILE: 'Reading certificate file: {{filePath}}',
  CERT_PARSING_CERTIFICATES: 'Parsing certificates configuration',
  CERT_RESOLVING_REFERENCE:
    'Resolving certificate reference "{{reference}}" for domain "{{domain}}"',
  CERT_REFERENCE_NOT_FOUND: 'Certificate reference "{{reference}}" could not be resolved.',
  CERT_USING_SUBSCRIPTION_ID:
    'Certificate "{{provided}}" appears to be a Subscription Instance ID (订阅实例ID). Use the numeric Certificate ID (证书ID) instead, e.g., "24019487". Find it in Aliyun CAS console → Certificate Details.',
  CERT_RESOLVED_UPLOAD: 'Certificate "{{name}}" resolved as upload mode (PEM files provided)',
  CERT_RESOLVED_REFERENCE:
    'Certificate "{{name}}" resolved as reference mode (certificate_id: {{certId}})',
  CERT_READING_PEM_FILES: 'Reading PEM files for certificate "{{name}}"',

  // Certificate inline PEM warning
  CERT_INLINE_PEM_WARNING:
    'Security warning: certificate_private_key appears to contain inline PEM content. Consider using a file path (e.g., ./certs/server.key) instead for better security.',

  // CAS (Certificate Authority Service) messages
  CAS_UPLOADING_CERT: 'Uploading certificate "{{name}}" to CAS',
  CAS_CERT_UPLOADED: 'Certificate "{{name}}" uploaded to CAS (certId: {{certId}})',
  CAS_UPLOAD_NO_CERT_ID: 'CAS upload succeeded but no certificate ID returned for "{{name}}"',
  CAS_FETCHING_CERT: 'Fetching certificate details from CAS (certId: {{certId}})',
  CAS_CERT_NOT_FOUND: 'Certificate not found in CAS (certId: {{certId}})',
  CAS_CERT_FETCH_FAILED: 'Failed to fetch certificate from CAS (certId: {{certId}}): {{error}}',
  CAS_DELETING_CERT: 'Deleting certificate from CAS (certId: {{certId}})',
  CAS_CERT_DELETED: 'Certificate deleted from CAS (certId: {{certId}})',

  // Tencent SSL certificate messages
  SSL_UPLOADING_CERT: 'Uploading certificate to Tencent SSL (alias: {{alias}})',
  SSL_CERT_UPLOADED:
    'Certificate uploaded to Tencent SSL (alias: {{alias}}, certificateId: {{certificateId}})',
  SSL_UPLOAD_NO_CERT_ID: 'SSL upload succeeded but no certificate ID returned for "{{alias}}"',
  SSL_DELETING_CERT: 'Deleting certificate from Tencent SSL (certificateId: {{certificateId}})',
  SSL_CERT_DELETED: 'Certificate deleted from Tencent SSL (certificateId: {{certificateId}})',
  SSL_CERT_NOT_FOUND: 'Certificate not found in Tencent SSL (certificateId: {{certificateId}})',
  SSL_DELETE_FAILED:
    'Failed to delete certificate from Tencent SSL (certificateId: {{certificateId}})',
  SSL_DEPLOYING_CERT:
    'Deploying certificate to {{resourceType}} (certificateId: {{certificateId}}, instances: {{instances}})',
  SSL_CERT_DEPLOY_SUBMITTED:
    'Certificate deploy task submitted to {{resourceType}} (certificateId: {{certificateId}}, deployRecordId: {{deployRecordId}})',
  SSL_CERT_DEPLOY_EXISTING_TASK:
    'Certificate deploy task already in progress for {{resourceType}} (certificateId: {{certificateId}})',
  SSL_CERT_DEPLOYED:
    'Certificate deployed to {{resourceType}} (certificateId: {{certificateId}}, deployRecordId: {{deployRecordId}})',
  SSL_CERT_DEPLOY_FAILED:
    'Failed to deploy certificate to {{resourceType}} (certificateId: {{certificateId}}): {{error}}',
  SSL_CERT_DEPLOY_COMPLETED:
    'Certificate deployment task {{deployRecordId}} ({{resourceType}}) completed successfully',
  SSL_CERT_DEPLOY_FAILED_RESULT:
    'Certificate deployment task {{deployRecordId}} ({{resourceType}}) failed: {{error}}',
  SSL_CERT_DEPLOY_POLL_TIMEOUT:
    'Certificate deployment task {{deployRecordId}} ({{resourceType}}) did not finish within {{timeoutSeconds}}s — check the Tencent SSL console for its final state',
  SSL_DEPLOY_RECORD_ID_MISSING:
    'Certificate deployment response for {{resourceType}} carried no deploy record id — skipping deployment-status polling',
  SSL_DEPLOY_POLL_ERROR: 'Deployment status check failed: {{error}}',
  COS_BUCKET_CERT_DEPLOYING:
    'Deploying SSL certificate to COS bucket domain: {{domain}} (bucket: {{bucketName}})',
  COS_BUCKET_CERT_DEPLOYED: 'SSL certificate deployed to COS bucket domain: {{domain}}',
  // Protocol messages
  PROTOCOL_INFERRED_REDIRECT:
    'Protocol "{{protocol}}" inferred HTTP-to-HTTPS redirect: {{redirect}}',

  // Retry utility messages
  RETRY_ATTEMPT: 'Retrying {{operation}} (attempt {{attempt}}/{{max}})...',
  RETRY_ATTEMPT_FAILED: '{{operation}} attempt {{attempt}}/{{max}} failed: {{error}}. Retrying...',
  RETRY_ALL_ATTEMPTS_FAILED: '{{operation}} failed after {{max}} attempts: {{error}}',
  RETRY_UNEXPECTED_FAILURE: '{{operation}} failed unexpectedly',

  // Rate Limit messages
  RATE_LIMIT_CREATING: 'Creating traffic control policy: {{policyName}}',
  RATE_LIMIT_CREATED: 'Traffic control policy created: {{policyName}} (ID: {{policyId}})',
  RATE_LIMIT_UPDATING: 'Updating traffic control policy: {{policyName}}',
  RATE_LIMIT_UPDATED: 'Traffic control policy updated: {{policyName}}',
  RATE_LIMIT_DELETING: 'Deleting traffic control policy: {{policyId}}',
  RATE_LIMIT_DELETED: 'Traffic control policy deleted: {{policyId}}',
  RATE_LIMIT_BINDING: 'Binding traffic control {{policyId}} to APIs in group {{groupId}}',
  RATE_LIMIT_BOUND: 'Traffic control {{policyId}} bound to {{apiCount}} API(s)',
  RATE_LIMIT_UNBINDING: 'Unbinding traffic control from APIs in group {{groupId}}',
  RATE_LIMIT_UNBOUND: 'Traffic control unbound from APIs in group {{groupId}}',
  RATE_LIMIT_NOT_FOUND: 'Traffic control policy not found: {{policyId}}',
  RATE_LIMIT_CREATE_FAILED: 'Failed to create traffic control policy: {{error}}',
  RATE_LIMIT_UPDATE_FAILED: 'Failed to update traffic control policy: {{error}}',
  RATE_LIMIT_DELETE_FAILED: 'Failed to delete traffic control policy: {{error}}',
  RATE_LIMIT_BIND_FAILED: 'Failed to bind traffic control to APIs: {{error}}',
  RATE_LIMIT_UNBIND_FAILED: 'Failed to unbind traffic control from APIs: {{error}}',
  RATE_LIMIT_CONFIG_INVALID: 'Invalid rate_limit configuration: must specify either qps or scopes',
  RATE_LIMIT_SCOPE_INVALID:
    'Rate limit scope "{{scope}}" is not supported by provider "{{provider}}"',
  RATE_LIMIT_LIMITBY_REQUIRES_NAME:
    'Rate limit limit_by type "{{type}}" requires a "name" parameter',
  RATE_LIMIT_SKIPPED_WARNING:
    'Rate limit creation failed but API deployment succeeded. You can retry by running deploy again.',

  // Volcengine provider messages
  PROVIDER_VOLCENGINE: 'Volcengine',
  VOLCENGINE_DEPLOYING_STACK: 'Deploying stack to Volcengine...',
  VOLCENGINE_CREATING_FUNCTION: 'Creating Volcengine function {{functionName}}',
  VOLCENGINE_UPDATING_FUNCTION: 'Updating Volcengine function {{functionName}}',
  VOLCENGINE_DELETING_FUNCTION: 'Deleting Volcengine function {{functionName}}',
  VOLCENGINE_FUNCTION_NOT_FOUND: 'Volcengine function {{functionName}} not found',
  VOLCENGINE_FUNCTION_READY: 'Volcengine function {{functionName}} is ready',
  VOLCENGINE_CREATING_BUCKET: 'Creating Volcengine TOS bucket {{bucketName}}',
  VOLCENGINE_DELETING_BUCKET: 'Deleting Volcengine TOS bucket {{bucketName}}',
  VOLCENGINE_BUCKET_NOT_FOUND: 'Volcengine TOS bucket {{bucketName}} not found',
  VOLCENGINE_CREATING_ROLE: 'Creating Volcengine IAM role {{roleName}}',
  VOLCENGINE_DELETING_ROLE: 'Deleting Volcengine IAM role {{roleName}}',
  VOLCENGINE_ROLE_NOT_FOUND: 'Volcengine IAM role {{roleName}} not found',
  VOLCENGINE_CREATING_APIGW: 'Creating Volcengine API Gateway {{gatewayName}}',
  VOLCENGINE_DELETING_APIGW: 'Deleting Volcengine API Gateway {{gatewayName}}',
  VOLCENGINE_APIGW_NOT_FOUND: 'Volcengine API Gateway {{gatewayName}} not found',
  VOLCENGINE_APIGW_WAITING_RUNNING:
    'Waiting for API Gateway {{gatewayName}} to be Running (status: {{status}}, attempt {{attempt}}/{{maxAttempts}})',

  // Additional Volcengine-specific messages
  RESOURCE_STATE_NOT_FOUND: 'Resource state not found for logical ID: {{logicalId}}',
  RESOURCE_INSTANCE_NOT_FOUND: 'Resource instance not found for logical ID: {{logicalId}}',
  UPDATING_RESOURCE_WITH_NO_CHANGES: 'No changes detected for {{resourceType}}: {{name}}',

  // Code deployment messages
  CODE_PACKAGE_TOO_LARGE:
    'Code package size ({{size}} MB) exceeds maximum limit. Max ZIP: {{maxZip}} MB, Max TOS: {{maxTos}} MB',
  CODE_PACKAGE_EXCEEDS_ZIP_LIMIT:
    'Code package ({{size}} MB) exceeds ZIP limit ({{limit}} MB), using TOS upload strategy',
  CODE_PACKAGE_EMPTY: 'Code package is empty',
  CODE_PACKAGE_MAY_MISS_HANDLER: 'Code package may not contain a handler file',
  CODE_PACKAGE_INVALID_ZIP: 'Invalid ZIP package: {{error}}',
  DEPLOYING_FUNCTION_WITH_ZIP: 'Deploying function {{functionName}} with ZIP package ({{size}} MB)',
  DEPLOYING_FUNCTION_WITH_TOS:
    'Deploying function {{functionName}} with TOS ({{size}} MB) to {{bucket}}/{{key}}',
  UPLOADING_CODE_TO_TOS: 'Uploading code to TOS: {{bucket}}/{{key}}',
  CODE_UPLOADED_TO_TOS: 'Code uploaded to TOS: {{bucket}}/{{key}} ({{size}} MB)',
  FUNCTION_CREATED: 'Function {{functionName}} created successfully',
  FUNCTION_CONFIGURATION_UPDATED: 'Function {{functionName}} configuration updated',
  UPDATING_FUNCTION_CODE_WITH_ZIP:
    'Updating function {{functionName}} code with ZIP package ({{size}} MB)',
  UPDATING_FUNCTION_CODE_WITH_TOS:
    'Updating function {{functionName}} code with TOS ({{size}} MB) to {{bucket}}/{{key}}',
  FUNCTION_CODE_UPDATED: 'Function {{functionName}} code updated',
  FUNCTION_DELETED: 'Function {{functionName}} deleted',
  FUNCTION_RELEASED: 'Function {{functionId}} released',
  WAITING_FOR_FUNCTION_RELEASE:
    'Waiting for function {{functionId}} release (status: {{status}}, attempt {{attempt}}/{{maxAttempts}})...',
  FUNCTION_ALREADY_GONE: 'Function {{functionName}} already gone',

  // TOS Object Storage messages
  TOS_BUCKET_CREATED: 'TOS bucket {{bucketName}} created successfully',
  TOS_BUCKET_DELETED: 'TOS bucket {{bucketName}} deleted successfully',
  TOS_BUCKET_ACL_UPDATED: 'TOS bucket {{bucketName}} ACL updated to {{acl}}',
  TOS_BUCKET_WEBSITE_CONFIGURED: 'TOS bucket {{bucketName}} website configured',
  TOS_BUCKET_WEBSITE_UPDATED: 'TOS bucket {{bucketName}} website configuration updated',
  TOS_BUCKET_NOT_FOUND: 'TOS bucket {{bucketName}} not found',
  TOS_BUCKET_TRACKED_CAN_RETRY:
    'Bucket is tracked in state, you can retry deployment to upload files',
  TOS_BUCKET_FILE_UPLOAD_FAILED_STATE_SAVED:
    'Failed to upload files to bucket, but bucket was created and saved to state: {{error}}',
  TOS_OBJECT_UPLOADED: 'Uploaded object {{key}} to bucket {{bucket}}',
  TOS_FILES_UPLOADED: 'Uploaded files from {{path}} to bucket {{bucket}}',
  VOLCENGINE_TOS_CLIENT_NOT_INITIALIZED: 'TOS client not initialized. Check your credentials.',
  VOLCENGINE_CDN_CLIENT_NOT_INITIALIZED: 'CDN client not initialized. Check your credentials.',
  VOLCENGINE_DNS_CLIENT_NOT_INITIALIZED: 'DNS client not initialized. Check your credentials.',
  VOLCENGINE_BUCKET_DELETE_FAILED: 'Failed to delete bucket {{bucketName}}: {{error}}',
  VOLCENGINE_FUNCTION_DELETE_FAILED: 'Failed to delete function {{functionName}}: {{error}}',
  VOLCENGINE_APIGW_CLIENT_NOT_INITIALIZED:
    'API Gateway client not initialized. Check your credentials.',
  VOLCENGINE_APIGW_DELETE_FAILED: 'Failed to delete API Gateway {{logicalId}}: {{error}}',

  // Volcengine IAM messages
  IAM_ROLE_CREATED: 'IAM role {{roleName}} created successfully',
  IAM_ROLE_DELETED: 'IAM role {{roleName}} deleted successfully',
  IAM_ROLE_ALREADY_EXISTS:
    'IAM role "{{roleName}}" already exists in cloud (state drift detected). ' +
    'Updating trust policy and reusing existing role.',
  IAM_ROLE_NOT_FOUND_IN_CLOUD:
    'IAM role "{{roleName}}" does not exist in the cloud provider. ' +
    'The role may have been deleted manually. ' +
    'To fix: remove the role from state and redeploy.',
  IAM_ROLE_DRIFT_RECOVERY_FAILED:
    'Failed to recover from IAM role state drift for "{{roleName}}": {{error}}. ' +
    'The role existed in the cloud but recovery operations failed. ' +
    'To fix: manually verify the role in the cloud console, remove it from state, and redeploy.',
  IAM_ROLE_TRUST_POLICY_UPDATED: 'IAM role {{roleName}} trust policy updated',
  IAM_ROLE_POLICY_UPDATED: 'IAM role {{roleName}} execution policy updated',
  IAM_POLICY_ALREADY_EXISTS: 'IAM policy {{policyName}} already exists, reusing',
  IAM_POLICY_ALREADY_ATTACHED: 'IAM policy {{policyName}} already attached to role {{roleName}}',
  IAM_POLICY_ATTACHED: 'IAM policy {{policyName}} attached to role {{roleName}}',
  IAM_POLICY_DETACHED: 'IAM policy {{policyName}} detached from role {{roleName}}',
  IAM_ROLE_INSTANCE_NOT_FOUND: 'IAM role instance not found in state for {{roleName}}',
  IAM_ROLE_TRN_MISSING:
    'IAM role TRN is missing and accountId is not available to construct it for {{roleName}}. ' +
    'Ensure the IAM role was created successfully and accountId is configured.',
  CREATING_IAM_ROLE: 'Creating IAM role: {{roleName}}',
  DELETING_IAM_ROLE: 'Deleting IAM role: {{id}}',
  IAM_POLICY_DETACH_FAILED:
    'Failed to detach IAM policy {{policyName}} from role {{roleName}}: {{error}}',

  // Tencent CAM role messages
  ATTACHING_MANAGED_POLICY: 'Attaching managed policy {{policyArn}} to role {{roleName}}',
  DETACHING_MANAGED_POLICY: 'Detaching managed policy {{policyArn}} from role {{roleName}}',
  MANAGED_POLICY_ATTACHED: 'Managed policy {{policyArn}} attached to role {{roleName}}',
  MANAGED_POLICY_DETACHED: 'Managed policy {{policyArn}} detached from role {{roleName}}',
  USING_EXISTING_ROLE: 'Using existing role {{roleArn}} for function',
  TENCENT_CAM_ROLE_CREATED: 'Tencent CAM role {{roleName}} created',
  TENCENT_CAM_ROLE_DELETED: 'Tencent CAM role {{roleName}} deleted',
  TENCENT_CAM_ROLE_NOT_FOUND: 'Tencent CAM role {{roleName}} not found in cloud provider',
  TENCENT_CAM_ROLE_ALREADY_EXISTS: 'Tencent CAM role {{roleName}} already exists',
  TENCENT_UIN_FETCH_FAILED:
    'Failed to fetch the Tencent UIN; function invoke permissions fall back to a wildcard resource: {{error}}',
  TENCENT_CAM_ROLE_DRIFT_RECOVERY_FAILED:
    'Tencent CAM role drift recovery failed for {{roleName}}: {{error}}',
  TENCENT_CAM_POLICY_ALREADY_ATTACHED: 'Policy already attached to CAM role {{roleName}}',
  TENCENT_CAM_POLICY_ALREADY_EXISTS: 'Tencent CAM policy already exists',

  // Volcengine TLS (Log Service) messages
  TLS_PROJECT_CREATED: 'TLS project {{projectName}} created successfully',
  TLS_PROJECT_DELETED: 'TLS project {{projectName}} deleted successfully',
  TLS_PROJECT_NOT_FOUND: 'TLS project {{projectName}} not found',
  TLS_PROJECT_ALREADY_EXISTS:
    'TLS project {{projectName}} already exists, adopting existing project',
  TLS_PROJECT_TIMEOUT: 'Timeout waiting for TLS project {{projectName}} to be ready',
  TLS_TOPIC_CREATED: 'TLS topic {{topicName}} created successfully',
  TLS_TOPIC_DELETED: 'TLS topic {{topicName}} deleted successfully',
  TLS_TOPIC_NOT_FOUND: 'TLS topic {{topicName}} not found',
  TLS_TAG_TARGET_NOT_FOUND: 'TLS {{resourceType}} not found while applying tags; skipping',
  VOLCENGINE_ROLE_NOT_FOUND_FOR_TAG:
    'IAM role {{roleName}} not found while applying tags; skipping',
  SHARED_TLS_PROJECT_IN_USE:
    '{{count}} topic(s) still reference shared TLS project {{projectName}}; retaining it',
  SHARED_TLS_PROJECT_DELETED: 'Deleted unused shared TLS project {{projectName}}',
  TLS_SHARED_PROJECT_NOT_OWNED:
    'Shared TLS project {{projectName}} exists but is not owned by this app (missing or foreign ownership tag); refusing to adopt or delete it',
  TLS_TOPIC_FOREIGN_OWNED:
    'TLS topic {{topicName}} exists but is owned by another stack; refusing to adopt',
  TLS_TOPIC_ALREADY_EXISTS: 'TLS topic {{topicName}} already exists, adopting existing topic',
  TLS_TOPIC_TIMEOUT: 'Timeout waiting for TLS topic {{topicName}} to be ready',
  TLS_INDEX_CREATED: 'TLS index for topic {{topicName}} created successfully',
  TLS_INDEX_DELETED: 'TLS index for topic {{topicName}} deleted successfully',
  TLS_INDEX_ALREADY_EXISTS: 'TLS index for topic {{topicName}} already exists, skipping creation',
  TLS_PROJECT_FAILED: 'TLS project {{projectName}} failed to create',
  TLS_TOPIC_FAILED: 'TLS topic {{topicName}} failed to create',
  CREATING_TLS_PROJECT: 'Creating TLS project: {{projectName}}',
  CREATING_TLS_TOPIC: 'Creating TLS topic: {{topicName}}',
  CREATING_TLS_INDEX: 'Creating TLS index for topic: {{topicName}}',
  DELETING_TLS_PROJECT: 'Deleting TLS project: {{id}}',
  DELETING_TLS_TOPIC: 'Deleting TLS topic: {{id}}',
  DELETING_TLS_INDEX: 'Deleting TLS index: {{id}}',
  WAITING_FOR_TLS_RESOURCES: 'Waiting for TLS resources to be ready: {{projectName}}/{{topicName}}',

  // Tencent CLS (Cloud Log Service) messages
  SHARED_CLS_LOGSET_IN_USE:
    '{{count}} topic(s) still reference shared CLS logset {{logsetName}}; retaining it',
  SHARED_CLS_LOGSET_DELETED: 'Deleted unused shared CLS logset {{logsetName}}',
  CLS_TOPIC_FOREIGN_OWNED:
    'CLS topic {{topicName}} exists but is owned by another stack; refusing to adopt',
  CLS_LOGSET_FOREIGN_OWNED:
    'CLS logset {{logsetName}} exists but is not owned by this app; refusing to adopt',
  CREATING_CLS_LOGSET: 'Creating CLS logset: {{logsetName}}',
  CREATING_CLS_TOPIC: 'Creating CLS topic: {{topicName}}',
  CREATING_CLS_INDEX: 'Creating CLS index for topic: {{topicName}}',
  DELETING_CLS_TOPIC: 'Deleting CLS topic: {{id}}',
  DELETING_CLS_INDEX: 'Deleting CLS index for topic: {{topicName}}',
  CLS_LOG_DISABLED: 'Disabled CLS log delivery for function {{functionName}}',

  // Volcengine veFaaS dependent resources
  VEFAAS_DEPENDENT_RESOURCES_TRACKED: 'Dependent resources (TLS, IAM) are tracked in state',
  VEFAAS_CAN_RETRY_DEPLOYMENT:
    'You can retry deployment - the system will reuse existing dependent resources',
  VEFAAS_FUNCTION_EXISTS_RECOVERY:
    'Function {{functionName}} already exists in provider (tainted recovery), skipping create and refreshing state',

  // CDN messages
  ENABLING_OSS_TRANSFER_ACCELERATION:
    'Enabling OSS transfer acceleration for bucket {{bucketName}}',
  OSS_TRANSFER_ACCELERATION_ENABLED: 'OSS transfer acceleration enabled for bucket {{bucketName}}',
  OSS_TRANSFER_ACCELERATION_ENABLE_FAILED:
    'Failed to enable OSS transfer acceleration for bucket {{bucketName}}: {{error}}',
  CREATING_CDN_DISTRIBUTION: 'Creating CDN distribution for {{domain}} with origin {{origin}}',
  CDN_DEPLOYING_CERTIFICATE: 'Deploying SSL certificate to CDN domain {{domain}}',
  CDN_DOMAIN_DELETED: 'CDN domain {{domain}} deleted successfully',
  CDN_DOMAIN_DELETE_FAILED: 'Failed to delete CDN domain {{domain}}: {{error}}',
  CDN_CERT_UNCHANGED_SKIPPED:
    'Certificate for {{domain}} unchanged (hash match) — skipping certificate deployment',
  FAILED_TO_REFRESH_STATE: 'Failed to refresh state for {{resourceType}}: {{name}}',
  FAILED_TO_UPLOAD_BUCKET_FILES:
    'Failed to upload files to bucket, but bucket was created and saved to state: {{error}}',
  FAILED_TO_ENABLE_ACCELERATION: 'Failed to enable transfer acceleration for bucket {{bucketName}}',
  CDN_ACCELERATE_CONFIG_CHANGED:
    'Cannot change CDN/accelerate settings for bucket {{bucketName}} via update. Use destroy+recreate to change CDN or acceleration configuration.',
  BINDING_REMOVING_DOMAIN: 'Removing custom domain binding {{domain}} from bucket {{bucketName}}',

  // Volcengine TOS bucket domains (issue #294)
  TOS_CUSTOM_DOMAIN_BOUND: 'Custom domain {{domain}} bound to TOS bucket {{bucketName}}',
  TOS_CUSTOM_DOMAIN_UNBOUND: 'Custom domain {{domain}} unbound from TOS bucket {{bucketName}}',
  TOS_TRANSFER_ACCELERATION_DISABLED: 'TOS bucket {{bucketName}} transfer acceleration disabled',
  CDN_DOMAIN_CREATED: 'CDN domain {{domain}} created successfully',
  CDN_CERT_UPLOAD_FAILED: 'CDN certificate upload did not return a certificate id',
  DNS_ZONE_NOT_FOUND:
    'Domain {{domain}} is not hosted in Volcengine DNS (TrafficRoute). Host the zone there or configure the CNAME record manually.',
  DNS_RECORD_CREATED: 'DNS record {{domain}} created',
  DNS_RECORD_UPDATED: 'DNS record {{domain}} updated',
  DNS_RECORD_EXISTS: 'DNS record {{domain}} already points at {{value}} — adopted as-is',
  DNS_RECORD_FOREIGN_EXISTS:
    'A CNAME record for {{domain}} already exists but points elsewhere; si does not modify records it does not manage. Point it at {{value}} or remove it, then redeploy.',
  TOS_DIRECT_BINDING_PEM_NOT_SUPPORTED:
    'Bucket "{{key}}": binding "{{domain}}" — TOS direct domain bindings reference certificates by id (`certificate_id`); TOS has no certificate-upload API for bucket domains, so inline PEM (`certificate_body`/`certificate_private_key`) is not supported. Put the certificate in the Volcengine certificate center and pass its id.',

  // CDN capability validation (issue #283, shared registry with #282)
  BUCKET_BINDING_PROTOCOL_REMOVED:
    'Bucket "{{key}}": the `protocol` field on binding "{{domain}}" was removed in v1 and was never applied by any provider. Remove it — HTTPS serving follows the certificate and HTTP→HTTPS redirect uses `cdn.force_redirect_https`.',
  CDN_SCOPE_MIGRATION_REQUIRED:
    'Bucket "{{key}}": the CDN `scope` value `domestic` was renamed in v1. Use `chinese_mainland` (acceleration inside mainland China, ICP filing required) on binding "{{domain}}".',
  CDN_TYPE_NOT_SUPPORTED_BY_PROVIDER:
    'cdn_type `{{cdnType}}` is not supported by provider `{{provider}}`. Supported values: {{supported}}.',
  CDN_NOT_SUPPORTED_ON_BUCKET_DOMAIN:
    'Bucket "{{key}}": CDN delivery on binding "{{domain}}" is not implemented for provider `{{provider}}` yet — remove the `cdn` block or configure CDN manually.',
  CDN_NOT_SUPPORTED_ON_EVENT_DOMAIN:
    'Event "{{eventKey}}": CDN delivery on the event domain is not implemented for provider `{{provider}}` yet — remove the `cdn` block or configure CDN manually.',
  FORCE_REDIRECT_HTTPS_REQUIRES_CERTIFICATE:
    'Bucket "{{key}}": `cdn.force_redirect_https` on binding "{{domain}}" requires a certificate — provide `certificate_id` or both `certificate_body` and `certificate_private_key`.',
  EVENT_CDN_SCOPE_MIGRATION_REQUIRED:
    'Event "{{eventKey}}": the CDN `scope` value `domestic` was renamed in v1. Use `chinese_mainland` (acceleration inside mainland China, ICP filing required).',
  EVENT_FORCE_REDIRECT_HTTPS_REQUIRES_CERTIFICATE:
    'Event "{{eventKey}}": `cdn.force_redirect_https` requires a certificate — provide `certificate_id` or both `certificate_body` and `certificate_private_key`.',
  CDN_DOMAIN_EXISTS_NOT_OWNED:
    'CDN domain "{{domain}}" already exists but its origin does not point at bucket "{{bucketName}}" — si will not adopt it. Remove the existing CDN domain or configure CDN manually.',

  // v1 bucket domains (issue #279): legacy forms are rejected with a migration mapping
  BUCKET_DOMAIN_MIGRATION_REQUIRED:
    'Bucket "{{key}}": the legacy "domain" field is no longer supported since v1. Declare bindings under "domains" instead — `domain: example.com` becomes `- domain_name: example.com`; a `domain` object keeps its certificate/protocol/cdn options as one list entry; `www_bind_apex: true` becomes an explicit `- domain_name: www.<host>` entry. See the migration guide: https://github.com/geek-fun/serverlessinsight/issues/279',
  BUCKET_WEBSITE_DOMAIN_MIGRATION_REQUIRED:
    'Bucket "{{key}}": the legacy "website.domain" field is no longer supported since v1. Move the binding to the top-level "domains" list (same fields). See the migration guide: https://github.com/geek-fun/serverlessinsight/issues/279',
  BUCKET_WWW_BIND_APEX_MIGRATION_REQUIRED:
    'Bucket "{{key}}": "www_bind_apex" was removed in v1. Declare the www host as an explicit bindings entry: `- domain_name: www.<host>` with the same certificate/protocol/cdn options. See the migration guide: https://github.com/geek-fun/serverlessinsight/issues/279',
  BUCKET_DOMAIN_ACCELERATE_MIGRATION_REQUIRED:
    'Bucket "{{key}}": per-domain "accelerate" was removed in v1. Transfer acceleration is a bucket-level feature — declare it as `accelerate: true` on the bucket. See the migration guide: https://github.com/geek-fun/serverlessinsight/issues/279',
  BUCKET_DOMAINS_DUPLICATE:
    'Bucket "{{key}}": duplicate custom domain binding "{{domain}}". Bindings are identified by normalized hostname — remove the repeated entry.',
  BUCKET_DOMAINS_WILDCARD_CONFLICT:
    'Bucket "{{key}}": exact domain "{{exact}}" conflicts with wildcard "{{wildcard}}" covering it. Rejecting co-existence — split the bindings across two buckets instead.',
  BUCKET_DOMAINS_PROVIDER_NOT_SUPPORTED:
    'Bucket "{{key}}": custom domain bindings ("domains") are not supported on provider "{{provider}}" yet.',
  BUCKET_ACCELERATE_PROVIDER_NOT_SUPPORTED:
    'Bucket "{{key}}": bucket-level transfer acceleration ("accelerate") is not supported on provider "{{provider}}" yet.',

  // Bucket IAM Policy messages
  BUCKET_POLICY_APPLYING: 'Applying IAM bucket policy to bucket {{bucketName}}',
  BUCKET_POLICY_APPLIED: 'IAM bucket policy applied to bucket {{bucketName}}',
  BUCKET_POLICY_DELETED: 'IAM bucket policy removed from bucket {{bucketName}}',
  OSS_BUCKET_POLICY_SET: 'OSS bucket policy set for {{bucketName}}',
  OSS_BUCKET_POLICY_DELETED: 'OSS bucket policy deleted for {{bucketName}}',
  COS_BUCKET_POLICY_SET: 'COS bucket policy set for {{bucketName}}',
  COS_BUCKET_POLICY_DELETED: 'COS bucket policy deleted for {{bucketName}}',
  TOS_BUCKET_POLICY_SET: 'TOS bucket policy set for {{bucketName}}',
  TOS_BUCKET_POLICY_DELETED: 'TOS bucket policy deleted for {{bucketName}}',

  // Auth / Login / Logout / Whoami messages
  LOGIN_ALREADY_LOGGED_IN:
    'Already logged in as {{userEmail}} (Org: {{orgName}}). Re-authenticate? [y/N]',
  LOGIN_REVOKING_OLD_KEY: 'Revoking old API key...',
  LOGIN_CHOOSE_METHOD: 'How would you like to authenticate?',
  LOGIN_OPTION_BROWSER: 'Login via Web Console (opens browser)',
  LOGIN_OPTION_API_KEY: 'Input API Key (paste an existing key)',
  LOGIN_SELECT_CHOICE: 'Enter choice (1): ',
  LOGIN_ENTER_API_KEY: 'Enter your API Key: ',
  LOGIN_VALIDATING_KEY: 'Validating API key...',
  LOGIN_KEY_INVALID: 'Invalid API key. Please check and try again.',
  LOGIN_KEY_FORMAT_INVALID: 'Invalid API key format. Expected: si_<prefix>_<secret>',
  LOGIN_STARTING_SERVER: 'Starting local server for authentication callback...',
  LOGIN_CALLBACK_ORIGIN_INVALID: 'Authorization callback came from an unexpected Console origin.',
  LOGIN_OPENING_BROWSER: 'Opening browser for Console authorization...',
  LOGIN_BROWSER_UNAVAILABLE:
    'Unable to open browser automatically.\nPlease visit the following URL in your browser:\n{{url}}',
  LOGIN_SERVER_DONE: 'Authorization received. Completing login...',
  LOGIN_SUCCESS: '✅ Logged in as {{userEmail}} · Org: {{orgName}}',
  LOGIN_SUCCESS_KEY: '✅ Authenticated with API key · Org: {{orgName}}',
  LOGIN_TIMEOUT: 'Login timed out. Please try again.',
  LOGIN_SERVER_ERROR: 'Login server error: {{error}}',
  LOGIN_CANCELLED: 'Login cancelled.',
  LOGIN_PICK_LINE: 'Select a ServerlessInsight region:',
  LOGIN_LINE_OPTION: '  {{index}}. {{name}}  ({{origin}})',
  LOGIN_LINE_PROMPT: 'Select a line [1-2]: ',
  LOGIN_LINE_MISMATCH:
    'The API key belongs to the {{keyLine}} line, but you are authenticating against {{line}}. Request a key from the {{line}} console — nothing was stored.',
  LOGIN_ORG_MISMATCH:
    'Authorized org "{{actual}}" does not match --org {{expected}}. Nothing was stored.\nThis API key belongs to org "{{actual}}". Either:\n  - pass --org {{actual}}, or\n  - use a key issued for org "{{expected}}" in the console.',
  LOGIN_ORG_MISMATCH_ACTIVE: 'Active profile "{{profileKey}}" is signed in as org "{{orgName}}".',
  LOGIN_NEED_LINE:
    'This API key carries no line segment. Pass --line international|china so it can be routed.',
  LOGIN_PROFILE_SAVED: '✅ Stored profile {{profileKey}} (now active) · {{userEmail}}',
  LOGIN_DIAG_LEGACY_FILE:
    'Stored credentials use the legacy single-profile format (consoleUrl: {{url}}).',
  LOGIN_DIAG_LOCALHOST_URL:
    'Stored credentials point to a non-production console ({{url}}) — likely a local dev server.',
  LOGIN_DIAG_LEGACY_KEY: 'Stored API key has no line segment (legacy format).',
  LOGIN_DIAG_MISSING_SLUG:
    'Stored profile "{{profileKey}}" has no verified org slug (placeholder key).',
  LOGIN_HEAL_DEBUG: 'healed profile {{from}} -> {{to}}',
  LOGIN_HEALED: '✅ Healed and re-verified stored profile {{profileKey}} · {{userEmail}}',
  LOGIN_HEAL_KEY_INVALID:
    'The stored API key was rejected by the console (401/403). The existing profile is kept — sign in again with a new key.',
  LOGIN_HEAL_UNREACHABLE:
    'Could not reach the console to verify the stored credentials. The existing profile is kept — try again later.',
  LOGIN_HEAL_LINE_UNRESOLVED:
    'Cannot determine the console line for the stored profile. Run: si login --si-api-key <key> --line <international|china>, or remove ~/.serverlessinsight/credentials.json and sign in again.',
  LOGIN_HEAL_SKIPPED:
    'The stored profile could not be re-keyed automatically. Sign in again with your API key to refresh it.',
  LOGIN_VALIDATE_UNREACHABLE:
    'Could not reach the console to validate the API key. Nothing was stored. Check your network and try again.',

  LOGOUT_REVOKING: 'Revoking API key...',
  LOGOUT_DELETING_CREDENTIALS: 'Deleting stored credentials...',
  LOGOUT_SUCCESS: '✅ Logged out of {{profileKey}}',
  LOGOUT_NOT_LOGGED_IN: 'Not logged in.',
  LOGOUT_REVOKE_FAILED: 'Failed to revoke API key: {{error}}',

  WHOAMI_LOGGED_IN: 'Logged in as {{userEmail}}',
  WHOAMI_ORG: 'Org: {{orgName}}',
  WHOAMI_CONSOLE: 'Console: {{url}}',
  WHOAMI_API_KEY: 'API Key: {{keyPrefix}}...',
  WHOAMI_NOT_LOGGED_IN: 'Not logged in. Run `si login` to authenticate.',
  WHOAMI_KEY_ACTIVE: 'active',
  WHOAMI_PROFILES_HEADER: 'Stored profiles ({{count}}):',
  WHOAMI_PROFILE: '{{marker}}{{profileKey}}  Org: {{orgName}}  Key: {{keyPrefix}}...',
  WHOAMI_ACTIVE_MARK: '* ',
  WHOAMI_ACTIVE_SUFFIX: ' (active)',

  // Credential messages
  CREDENTIAL_NOT_FOUND: 'No credentials found.',
  CREDENTIAL_CORRUPTED: 'Credentials file is corrupted. Run `si login` again.',
  CREDENTIAL_FILE_PERMISSION: 'Warning: credentials.json has permissions {{perms}}, recommend 0600',
  CREDENTIAL_KEY_EXPIRED: 'Stored API key is expired. Run `si login` again.',
  CREDENTIAL_KEY_REVOKED: 'API key revoked. Run `si login` or update SI_API_KEY.',
  CREDENTIAL_KEY_DISABLED: 'API key disabled by administrator. Contact your admin.',
  CREDENTIAL_NETWORK_ERROR: 'Unable to reach Console. Check your connection.',
  CREDENTIAL_KEY_SCOPE: 'API key does not have {{permission}} permission for service {{service}}',

  // SaaS backend messages
  SAAS_BACKEND_LOADING_STATE: 'Loading state from Console...',
  SAAS_BACKEND_SAVING_STATE: 'Saving state to Console...',
  SAAS_BACKEND_LOCK_CHECK: 'Checking deployment lock status...',
  SAAS_BACKEND_NO_CREDENTIALS:
    'SaaS state requires Console login.\nRun `si login`, or:\n- Set SI_API_KEY environment variable\n- Use --si-api-key flag\n- Configure a local or bucket backend in serverlessinsight.yml',
  SAAS_BACKEND_CONSOLE_UNREACHABLE:
    'Unable to reach Console. Deploy requires Console connectivity.',
  SAAS_ORG_MISMATCH:
    'The target org "{{declared}}" does not match the org "{{actual}}" of the current API key. Use credentials for the target org or update the org in your YAML or command.',
  SAAS_ORG_UNVERIFIED:
    'Cannot verify that the API key belongs to org "{{org}}". Run `si login` or use a key whose organization the console can verify.',
  SAAS_ORG_FROM_CREDENTIALS:
    'Target org: {{orgName}} (from credentials; declare a top-level `org` in the YAML to pin it explicitly)',
  SAAS_STATE_ORG_MISMATCH:
    'The org recorded in state ({{stateOrgId}}) does not match the org of the current credentials ({{keyOrgId}}) — either the wrong API key is in use, or the organization was deleted and recreated under the same name.\nVerify your credentials (`si login`) or the organization state before retrying; nothing was written.',
  SAAS_LINE_INVALID: 'Unknown line "{{value}}". Valid lines: {{lines}}.',
  SAAS_LINE_UNRESOLVED:
    'Cannot determine which ServerlessInsight line to use for {{operation}}.\nFix one of:\n- Run `si login` (pick a region)\n- Pass `--line international|china`\n- Pass `--org <slug>` matching a stored profile\n- Use a line-stamped API key (created on the new console)',
  SAAS_LINE_AMBIGUOUS_ORG:
    'Org "{{org}}" exists on multiple lines ({{lines}}). Pass `--line <line>` to choose one.',
  SAAS_LINE_CONFLICT:
    'Line conflict: {{source}} selects the {{line}} line, but the resolved line is {{resolvedLine}}. Align them and retry.',
  SAAS_LINE_ENV_DEPRECATED:
    'SI_CONSOLE_LINE is deprecated: it only applies to legacy API keys without a line segment and will be removed after line-stamped issuance. Create a new key in the console.',
  SAAS_LINE_PROMPT_HEADER:
    'Multiple ServerlessInsight profiles stored — choose one for {{operation}}:',
  SAAS_LINE_PROMPT_OPTION: '  {{index}}. {{profileKey}}',
  SAAS_LINE_PROMPT_SELECT: 'Select a profile [1-{{count}}]: ',

  // API error messages
  API_ERROR_401: 'API key is invalid or expired. Run `si login` to update.',
  API_ERROR_403: 'Access forbidden. Contact your administrator.',
  API_ERROR_404: 'Not found. If you expected existing state, check the app/service/stage names.',
  API_ERROR_409: 'State conflict: {{message}}',
  API_ERROR_NETWORK: 'Network error: {{message}}. Check your connection.',
  API_ERROR_UNKNOWN: 'API error ({{status}}): {{message}}',

  // ===== `si migrate` — legacy state → Console (docs/state-migration-saas.md) =====
  CMD_MIGRATE_DESC:
    'Migrate a local/bucket state to the Console (one-time; run AFTER upgrading every writer CLI)',
  OPT_FORCE: 'Import as a new version even when the target stage already has Console state',
  OPT_NO_MARKER:
    'Skip writing the migration marker into the legacy state (NOT recommended: the legacy path stays writable until cutover)',
  OPT_DRY_RUN: 'Show the migration mapping and impact without writing anything',
  OPT_ROLLBACK: 'Clear the migration marker from the legacy state (explicit undo)',
  MIGRATE_NO_BACKEND_SOURCE:
    'No legacy state to migrate: this stack has no backend.state_manager block (it already uses the Console by default), or it is explicitly SAAS.',
  MIGRATE_NEED_CREDENTIALS:
    'Console credentials required. Run `si login` first, or pass --si-api-key.',
  MIGRATE_PREFLIGHT_OK: 'Console identity OK: org {{orgName}} ({{orgId}})',
  MIGRATE_WRITER_CONFIRMATION:
    'Have ALL writers already upgraded to this CLI version (every CI image and teammate machine)? The marker is invisible to older CLIs. Confirm to continue (y/N)',
  MIGRATE_CONFIRMATION: 'Proceed with the migration above? (y/N)',
  MIGRATE_DRY_RUN_NOTICE: 'Dry run — nothing was written (no Console upload, no marker).',
  MIGRATE_TARGETS_HEADER:
    'Migration targets (org: {{orgName}}) — existing targets are mapped by name, the rest will be auto-created:',
  MIGRATE_TARGET_APP_EXISTS: '  app "{{app}}" → exists, mapped by name ({{appId}})',
  MIGRATE_TARGET_APP_CREATE: '  app "{{app}}" → will be auto-created',
  MIGRATE_TARGET_SERVICE_EXISTS:
    '  service "{{service}}" → exists, mapped by name ({{serviceId}}, provider {{provider}})',
  MIGRATE_TARGET_SERVICE_CREATE:
    '  service "{{service}}" → will be auto-created (provider {{provider}})',
  MIGRATE_TARGET_STAGE_NEW:
    '  stage {{stage}}: {{count}} resource(s) → stage will be registered, import as v1',
  MIGRATE_TARGET_STAGE_EMPTY: '  stage {{stage}}: {{count}} resource(s) → import as v1',
  MIGRATE_TARGET_STAGE_EXISTS:
    '  stage {{stage}}: {{count}} resource(s) → Console already has v{{version}}; --force imports as a new version, otherwise this stage fails',
  MIGRATE_TARGETS_HINT:
    'Targets are matched by name. To control the destination (members, naming, …), pre-create the app/service in the Console first — si migrate maps onto them instead of creating new ones.',
  MIGRATE_PROVIDER_MISMATCH_TARGET:
    'Service "{{service}}" already exists with provider "{{existingProvider}}", but the YAML declares "{{ymlProvider}}" — importing {{ymlProvider}} state into it is not supported.',
  MIGRATE_NOTHING_TO_MIGRATE: 'The selected source has no resources or shared state to migrate.',
  MIGRATE_STAGE_NOT_FOUND: 'Stage "{{stage}}" does not exist in the legacy state.',
  MIGRATE_PROVIDER_MISMATCH:
    'Provider mismatch: state says "{{stateProvider}}" but YAML says "{{ymlProvider}}".',
  MIGRATE_ALREADY_MARKED: 'The selected source state already carries the migration marker.',
  MIGRATE_UPLOADING: 'Uploading stage {{stage}} to Console...',
  MIGRATE_UPLOADED:
    '  ✓ stage {{stage}} → version {{version}}{{deduped}} (app {{appId}}, service {{serviceId}})',
  MIGRATE_UPLOADED_DEDUPLICATED: ' (unchanged, deduplicated)',
  MIGRATE_VERIFY_FAILED:
    'Read-back verification FAILED for stage {{stage}} — the migration marker was NOT written. Compare the Console state version with your legacy state, then re-run `si migrate`.',
  MIGRATE_MARKER_WRITTEN: 'The migrated source partitions are now read-only (managedBy=saas).',
  MIGRATE_MARKER_SKIPPED:
    'WARNING: --no-marker was set. The legacy backend stays writable until cutover — complete the YAML cutover immediately.',
  MIGRATE_ROLLBACK_NO_MARKER:
    'No migration marker found on the legacy state — nothing to roll back.',
  MIGRATE_ROLLBACK_DONE: 'Migration marker cleared. The legacy backend is writable again.',
  MIGRATE_ROLLBACK_DONE_HINT:
    'If you already removed the backend.state_manager block from your YAML, restore it before deploying via the legacy backend.',
  MIGRATE_CUTOVER_STEPS:
    'Before switching backends, finish migrating every partition that will use SaaS. Then remove backend.state_manager from serverlessinsight.yml, declare the Console org at the top level, and run `si diff` for each migrated partition. Resume deploys once every diff is empty.',
  MIGRATION_MARKER_REFUSED:
    'This state has been migrated to the ServerlessInsight Console (managedBy=saas) and the legacy backend is closed for changes.\n  • To continue with the Console: remove the backend.state_manager block from your YAML, declare a top-level org: <slug>, then deploy again.\n  • To deliberately use the legacy backend: run `si migrate --rollback` to clear the marker.',
  MIGRATION_MARKER_WARN:
    'This state has been migrated to the Console (managedBy=saas) — the copy shown here is read-only and may be stale. Do not deploy from this backend.',
  SCOPE_KEY_PART_REQUIRED: "'{{label}}' is required and must not be empty",
  SCOPE_KEY_PART_INVALID:
    "'{{label}}' value '{{part}}' is not path-safe: it must not be empty, contain '/', '\\', '..' or leading/trailing whitespace",
  EFFECTIVE_CONFIG_UNKNOWN_PROVIDER:
    "Unknown provider '{{provider}}'. Supported providers: aliyun, tencent, volcengine, huawei, aws",
  EFFECTIVE_CONFIG_RESOURCE_UNSUPPORTED:
    "Provider '{{provider}}' cannot deploy '{{resource}}' from this template. Adjust the template before overriding the provider.",
  EFFECTIVE_CONFIG_REGION_REQUIRED:
    'A region is required: pass -r/--region, set provider.region in the YAML, or set the SI_REGION environment variable',

  STATE_AGGREGATE_INVALID:
    'The aggregate state document is malformed. Restore a verified backup before continuing.',
  STATE_STORE_UPGRADE_REQUIRED:
    'State at {{location}} requires an in-place format upgrade. Deploy, destroy and SaaS handoff prepare it automatically before planning or importing.',
  STATE_PARTITION_PATCH_INVALID: 'Only deployment ownership and migration metadata can be patched.',
  STATE_PLAN_BASE_CHANGED:
    'The selected deployment state changed after planning. Generate and approve a new plan before continuing.',
  STATE_SCOPED_VERSION_UNSUPPORTED: 'Unsupported state version {{version}}',
  STATE_SCOPED_IDENTITY_MISMATCH: 'State identity does not match the requested deployment scope',
  STATE_SCOPED_IDENTITY_DETAILS_MISMATCH:
    'State identity ({{stored}}) does not match the bound deployment scope ({{requested}})',
  STATE_WRITE_NOT_READY: 'Regional state writes are not ready for this deployment scope',
  STATE_BUCKET_NOT_FOUND:
    'The state storage bucket does not exist ({{code}}). Create the bucket or fix the backend.state_manager configuration — the missing bucket is not treated as empty state',
  STATE_BUCKET_ACCESS_DENIED:
    'Access to the state storage bucket was denied ({{code}}). Check the storage credentials — an authorization failure is never treated as empty state',
  STATE_STORAGE_CREDENTIALS_MISSING:
    "State storage needs credentials for {{provider}}. Configure that cloud's credential environment variables. Workload credentials from another provider are never reused.",
  SAAS_REGIONAL_SCOPE_UNSUPPORTED:
    'The Console at {{consoleUrl}} does not advertise compatible regional deployment states (scope protocol 3 and state format 4.0). Upgrading the CLI alone cannot isolate regions safely — update the Console, or keep using the previous CLI release for unscoped deployments',
  SAAS_STATE_SCOPE_MISMATCH:
    'The Console returned state for stage {{storedStage}} / region {{storedRegion}}, but this command targets stage {{stage}} / region {{region}}. Refusing to mix regional scopes',
  SAAS_READ_ONLY_WRITE_REFUSED:
    'This SaaS backend instance was created read-only (diff/show); state writes are refused',
  SAAS_WRITE_BLOCKED_UNSCOPED_STATE:
    "The current state of stage {{stage}} on the Console has no regional scope recorded (it predates regional isolation). Run the Console-side migration for this service before deploying to region {{region}} — writing here would overwrite another region's state",
  REGIONAL_MIGRATION_UNSUPPORTED_SOURCE:
    'Expected a legacy V3.0 state aggregate but found version "{{version}}". No V3 upgrade is needed',
  REGIONAL_MIGRATION_SOURCE_MANAGED_BY_SAAS:
    'This legacy state has been migrated to (and is owned by) the ServerlessInsight Console (managedBy=saas). An in-place upgrade would create an unmarked local copy and reopen double-write hazards — refused. Continue on the Console backend, or run `si migrate --rollback` first only if you deliberately want to hand ownership back',
  REGIONAL_MIGRATION_INCOMPLETE_STAGE_COVERAGE:
    'The automatic upgrade must preserve every resource in every stage. Source coverage is incomplete; review the source and recovery records before retrying.',
  REGIONAL_MIGRATION_PENDING:
    'State upgrade {{opId}} is incomplete. Re-run the deploy, destroy or migrate operation to resume with the reviewed region binding.',
  SAAS_STATE_BASE_UNKNOWN: 'Load the regional state before saving or starting a deployment.',
  REGIONAL_LOCK_STALE:
    'State is currently locked (stale lock detected).\n{{info}}\nIf you are certain no other operation is running, use:\n  si force-unlock {{id}}',
  REGIONAL_LOCK_TIMEOUT: 'Failed to acquire lock after {{seconds}} seconds.\n{{info}}',
  REGIONAL_LOCK_FAILED: 'Failed to acquire lock.\n{{path}}',
  MIGRATE_SOURCE_FORMAT_INVALID:
    'The source backend did not provide a valid single-deployment V4 view after automatic preparation. Nothing was imported.',
  MIGRATE_TARGET_REGIONAL_REQUIRED:
    'The target service still uses legacy state. Complete its Console-side binding and activation before importing a regional state.',
  SAAS_STATE_ACK_INVALID:
    'The state server did not confirm a valid regional snapshot and content hash. Refusing to guess the next state revision; upgrade the server to scope protocol 3.',

  REGIONAL_MIGRATION_PROVIDER_MISMATCH:
    'The source records provider "{{source}}", while the command selects "{{effective}}". The upgrade preserves the source provider; workload overrides never rewrite historical ownership.',
  REGIONAL_MIGRATION_UNKNOWN_REGION_REQUIRED:
    'Some resources carry no region evidence (pre-regional state). Re-run with --bind-unknown-region <region> to bind them explicitly to a region — the CLI never guesses historical regions from YAML or filenames',
  REGIONAL_MIGRATION_SOURCE_CHANGED:
    'The source state changed during its format upgrade. Refusing to overwrite it; review the source and retained recovery records before retrying.',
  REGIONAL_MIGRATION_APPLIED:
    'State upgraded in place (operation {{opId}}). Stage/provider/region partitions now share the original file or Bucket key. Continuing the requested operation.',
  REGIONAL_MIGRATION_PARTIAL_FAILURE:
    'State upgrade interrupted (operation {{opId}}): {{error}}. Keep the source backup and journal; re-run the same operation to resume.',
  REGIONAL_MIGRATION_BACKUP_MISSING:
    'Original backup for state upgrade {{opId}} is missing; cannot safely resume. Restore that backup before retrying.',
  REGIONAL_MIGRATION_UNKNOWN_ITEM: '  • [{{stage}}] {{logicalId}} ({{kind}})',

  OPT_BIND_UNKNOWN_REGION: 'explicitly bind resources without region evidence to this region',
  HTTP_TRIGGER_AUTH_TYPE_REQUIRED:
    "HTTP trigger '{{functionName}}' requires 'auth_type' (public or iam)",
  CREATING_HTTP_TRIGGER:
    "Creating HTTP trigger '{{triggerName}}' for function '{{functionName}}'...",
  HTTP_TRIGGER_CREATED: "HTTP trigger '{{triggerName}}' created for function '{{functionName}}'",
  UPDATING_HTTP_TRIGGER: "Recreating HTTP trigger for function '{{functionName}}'...",
  DELETING_HTTP_TRIGGER:
    "Deleting HTTP trigger '{{triggerName}}' for function '{{functionName}}'...",
  HTTP_TRIGGER_DELETED: "HTTP trigger '{{triggerName}}' deleted",
  HTTP_TRIGGER_NOT_FOUND: "HTTP trigger '{{triggerName}}' not found in provider, skipping delete",
  CREATING_CUSTOM_DOMAIN: "Creating custom domain '{{domainName}}'...",
  CUSTOM_DOMAIN_CREATED: "Custom domain '{{domainName}}' created",
  UPDATING_CUSTOM_DOMAIN: "Updating custom domain '{{domainName}}'...",
  DELETING_CUSTOM_DOMAIN: "Deleting custom domain '{{domainName}}'...",
  CUSTOM_DOMAIN_DELETED: "Custom domain '{{domainName}}' deleted",
  DOMAIN_NOT_SUPPORTED_PROVIDER: "Custom domain is not supported for provider '{{provider}}'",
  // Function domain bindings (issue #286)
  FUNCTION_DOMAIN_MIGRATION_REQUIRED:
    'Function "{{fnKey}}": the legacy single-object "domain" field is no longer supported — declare custom domains as a "domains" list instead',
  FUNCTION_DOMAINS_PROVIDER_NOT_SUPPORTED:
    'Function "{{fnKey}}": custom domain bindings ("domains") are not supported by provider "{{provider}}"',
  FUNCTION_DOMAINS_HTTP_TRIGGER_REQUIRED:
    'Function "{{fnKey}}": declaring "domains" requires an HTTP trigger ("triggers.http") — the domain routes through the function URL it creates',
  FUNCTION_DOMAINS_AUTH_TYPE_PUBLIC_REQUIRED:
    'Function "{{fnKey}}": "domains" requires triggers.http.auth_type to be "public"',
  FUNCTION_DOMAINS_ACCESS_PUBLIC_REQUIRED:
    'Function "{{fnKey}}": "domains" requires triggers.http.access to include "public" when declared — an intranet-only function URL cannot serve a custom domain',
  FUNCTION_DOMAINS_WILDCARD_NOT_SUPPORTED:
    'Function "{{fnKey}}": wildcard domain "{{domain}}" is not supported by provider "{{provider}}"',
  FUNCTION_DOMAINS_INVALID_PATH:
    'Function "{{fnKey}}": invalid route path "{{path}}" — it must start with "/" and may contain at most one trailing "*" (e.g. "/api/*")',
  FUNCTION_DOMAINS_DUPLICATE_BINDING:
    'Function "{{fnKey}}": duplicate domain binding "{{domain}}" with route path "{{path}}"',
  FUNCTION_DOMAINS_PROTOCOL_MISMATCH:
    'Domain "{{domain}}": bindings under "{{fnKey}}" and "{{otherFnKey}}" declare different protocols — protocol is a per-domain setting and must be consistent across same-domain bindings',
  FUNCTION_DOMAINS_CERTIFICATE_MISMATCH:
    'Domain "{{domain}}": bindings under "{{fnKey}}" and "{{otherFnKey}}" declare different certificates — the certificate is a per-domain setting and must be consistent across same-domain bindings',
  FUNCTION_DOMAINS_PATH_CONFLICT:
    'Domain "{{domain}}": functions "{{fnKey}}" and "{{otherFnKey}}" both declare route path "{{path}}" — same-domain route paths must not duplicate exactly (nested prefixes like "/api/*" and "/*" are allowed)',
  FUNCTION_DOMAIN_EXISTS_NOT_OWNED:
    "Custom domain '{{domainName}}' already exists but is not managed by this stack (its routes do not point at this stack's functions)",
  FUNCTION_DOMAIN_OWNED_ADOPT:
    "Adopting custom domain '{{domainName}}' previously created by this stack",
  UPDATING_FUNCTION_DOMAIN_ROUTES:
    "Updating route table of custom domain '{{domainName}}' ({{count}} routes)...",
  REMOVING_FUNCTION_DOMAIN_ROUTES:
    "Removing routes of function '{{functionName}}' from custom domain '{{domainName}}'...",
  FUNCTION_DOMAIN_ROUTE_RELEASED:
    "Function '{{functionName}}' was the last binding on custom domain '{{domainName}}' — deleting the domain",
  EVENT_FLUSH_FAILED:
    'Failed to flush deployment events for {{deploymentId}} ({{count}} events): {{error}}',
  EVENT_REPLAY_FAILED: 'Failed to replay event queue file {{file}}: {{error}}',
  INVALID_HTTP_TRIGGER_AUTH_TYPE:
    "Invalid HTTP trigger auth_type '{{authType}}'; must be 'public' or 'iam'",

  // Timer trigger messages (issue #258)
  TIMER_TRIGGER_NAME_REQUIRED: "Timer trigger on function '{{functionName}}' requires 'name'",
  TIMER_TRIGGER_CRON_REQUIRED: "Timer trigger '{{name}}' requires 'cron'",
  TIMER_TRIGGER_DUPLICATE_NAME:
    "Duplicate timer trigger name '{{name}}' on function '{{functionName}}'",
  TIMER_TRIGGER_LIMIT_EXCEEDED:
    "Function '{{functionName}}' has {{count}} timer triggers; provider {{provider}} allows at most {{max}}",
  SEMANTIC_TIMER_CRON_INVALID:
    "Timer trigger '{{name}}' on function '{{functionName}}' has invalid cron '{{cron}}': {{reason}}",
  TIMER_TRIGGER_NOT_SUPPORTED_PROVIDER:
    "Timer triggers are not supported for provider '{{provider}}'",
  TIMER_TRIGGER_PAYLOAD_NOT_SUPPORTED:
    "Timer trigger '{{name}}' on provider {{provider}} does not support 'payload'",
  CREATING_TIMER_TRIGGER:
    "Creating timer trigger '{{triggerName}}' for function '{{functionName}}'...",
  TIMER_TRIGGER_CREATED: "Timer trigger '{{triggerName}}' created for function '{{functionName}}'",
  UPDATING_TIMER_TRIGGER:
    "Recreating timer trigger '{{triggerName}}' for function '{{functionName}}'...",
  DELETING_TIMER_TRIGGER:
    "Deleting timer trigger '{{triggerName}}' for function '{{functionName}}'...",
  TIMER_TRIGGER_DELETED: "Timer trigger '{{triggerName}}' deleted",
  TIMER_TRIGGER_NOT_FOUND: "Timer trigger '{{triggerName}}' not found in provider, skipping delete",
  TIMER_TRIGGER_ALREADY_ATTACHED:
    "Timer trigger '{{triggerName}}' is already attached to function '{{functionName}}', skipping create",
  PLAN_DRIFT_TIMER_TRIGGER: 'Timer triggers differ from the requested configuration',
  PLAN_TIMER_TRIGGER_PROBE_FAILED:
    "Failed to probe timer triggers for function '{{functionName}}': {{error}}",

  // si-cron messages (issue #258)
  SI_CRON_EMPTY: 'si-cron expression is empty',
  SI_CRON_WRONG_FIELD_COUNT:
    'expects 5 fields (minute hour day month weekday), 6 fields with a seconds prefix, or @every <duration>; got {{count}}',
  SI_CRON_FIELD_INVALID: "field '{{field}}' has invalid value '{{value}}'",
  SI_CRON_FIELD_EMPTY: "field '{{field}}' is empty",
  SI_CRON_FIELD_RANGE: "field '{{field}}' value '{{value}}' out of range {{min}}-{{max}}",
  SI_CRON_STEP_INVALID: "field '{{field}}' has invalid step '{{step}}'",
  SI_CRON_RANGE_DESCENDING: "field '{{field}}' has descending range '{{range}}'",
  SI_CRON_EVERY_INVALID:
    "'@every {{duration}}' is not a valid duration; use forms like '30s', '5m', '1h', '1d'",
  SI_CRON_EVERY_NOT_EXPRESSIBLE:
    'this @every interval cannot be expressed as a {{dialect}} cron; use durations that divide evenly (15s, 30s, 1m, 5m, 15m, 30m, 1h, 2h, 6h, 12h, 1d)',
  SI_CRON_SHIFT_UNSUPPORTED:
    "cron '{{cron}}' cannot be shifted to UTC+8 without changing which dates fire; avoid day-of-month/day-of-week schedules with UTC hours >= 16 that cross a month boundary",
  SI_CRON_SECONDS_UNSUPPORTED:
    "cron '{{cron}}' has non-zero seconds which a 5-field crontab provider does not support",

  // Nested live-repair failures (issue #234 executor reconciles)
  NESTED_REPAIR_FAILED: "Failed to repair nested resource '{{resource}}': {{error}}",

  // ===== Issue #251: previously hardcoded messages (now i18n) =====
  UNSUPPORTED_PROVIDER: 'Unsupported provider: {{provider}}',
  FORCE_UNLOCK_NO_LOCATION_MODE: 'Not supported in no-location mode',
  SHOW_LOADING_STATE: 'Loading state for app: {{app}}, service: {{service}}, stage: {{stage}}...',
  SHOW_SAAS_BACKEND_FALLBACK: 'SaaS backend unavailable: {{error}}. Using local state.',
  SHOW_REMOTE_BACKEND_FALLBACK:
    'Failed to load state from remote backend: {{error}}. Using local state.',
  SHOW_NO_RESOURCES: 'No resources found in state.',
  SHOW_STATE_LOCATION: 'State location: {{stateLocation}}',
  SHOW_BACKEND_REMOTE: 'Backend: Remote',
  SHOW_BACKEND_SAAS: 'Console (SaaS state)',
  SHOW_DEPLOY_HINT: 'To deploy resources, run: si deploy',
  SHOW_HEADER_DEPLOYED: 'DEPLOYED RESOURCES',
  SHOW_CATEGORY_HEADER: '📦 {{label}}',
  SHOW_HEADER_SUMMARY: 'SUMMARY',
  SHOW_SUMMARY_PROVIDER: '  Provider:     {{value}}',
  SHOW_SUMMARY_APP: '  App:          {{value}}',
  SHOW_SUMMARY_SERVICE: '  Service:      {{value}}',
  SHOW_SUMMARY_STAGE: '  Stage:        {{value}}',
  SHOW_SUMMARY_RESOURCES: '  Resources:    {{value}}',
  SHOW_SUMMARY_LAST_UPDATED: '  Last Updated: {{value}}',
  SHOW_LOCKED_BY: 'Lock Status: LOCKED by {{user}}',
  SHOW_UNLOCKED: 'Lock Status: UNLOCKED',
  APIGW_CHECKING_DNS_STATUS: 'Checking DNS record status...',
  APIGW_GROUP_CREATE_NO_ID: 'Failed to create API Gateway group: no groupId returned',
  APIGW_API_CREATE_NO_ID: 'Failed to create API: no apiId returned',
  APIGW_GROUP_NO_SUBDOMAIN:
    'API group {{groupName}} has no subDomain — cannot configure domain binding',
  SG_INVALID_RULE_FORMAT: 'Invalid security group rule format: {{rule}}',
  SG_CREATE_FAILED: 'Failed to create security group',
  SG_SKIP_INVALID_INGRESS: 'Skipping invalid ingress rule: {{rule}}. {{error}}',
  SG_INGRESS_ALREADY_EXISTS: 'Ingress rule already exists, skipping: {{rule}}',
  SG_ADD_INGRESS_FAILED: 'Failed to add ingress rule: {{rule}}. {{error}}',
  SG_SKIP_INVALID_EGRESS: 'Skipping invalid egress rule: {{rule}}. {{error}}',
  SG_EGRESS_ALREADY_EXISTS: 'Egress rule already exists, skipping: {{rule}}',
  SG_ADD_EGRESS_FAILED: 'Failed to add egress rule: {{rule}}. {{error}}',
  SG_AUTHORIZE_RULE_FAILED: 'Failed to authorize {{ruleType}} rule for {{target}}: {{error}}',
  SG_REVOKE_RULE_FAILED: 'Failed to revoke {{ruleType}} rule for {{target}}: {{error}}',
  SG_GET_INGRESS_FAILED: 'Failed to get ingress rules: {{error}}',
  SG_GET_EGRESS_FAILED: 'Failed to get egress rules: {{error}}',
  FC3_FUNCTION_FAILED_STATE:
    'FC3 function {{functionName}} is in Failed state (reason: {{reason}})',
  FC3_TIMEOUT_ACTIVE: 'Timed out waiting for FC3 function {{functionName}} to become Active',
  FC3_TIMEOUT_DELETED: 'Timed out waiting for FC3 function {{functionName}} to be deleted',
  NAS_CREATE_FS_FAILED: 'Failed to create NAS file system',
  NAS_CREATE_MOUNT_TARGET_FAILED: 'Failed to create NAS mount target',
  NAS_LIST_MOUNT_TARGETS_FAILED: 'Failed to list mount targets: {{error}}',
  DNS_OPERATION_ERROR: 'DNS error: {{error}}',
  SLS_WAITING_PROJECT:
    'Waiting for SLS project {{projectName}} to be ready (current status: {{status}})',
  SLS_WAITING_LOGSTORE: 'Waiting for SLS logstore {{projectName}}/{{logstoreName}} to be ready...',
  OTS_WAITING_TABLE:
    'Waiting for table {{tableName}} to be ready... (attempt {{attempt}}/{{maxAttempts}})',
  OTS_TABLE_READY: 'Table {{tableName}} is ready',
  OTS_TABLE_TIMEOUT: 'Timeout waiting for table {{tableName}} to be ready',
  OTS_CREATE_TABLE_FAILED: 'Failed to create table {{tableName}}: {{error}}',
  OTS_TABLE_CREATED: 'Successfully created table {{tableName}}',
  OTS_DESCRIBE_TABLE_FAILED: 'Failed to describe table {{tableName}}: {{error}}',
  OTS_UPDATE_TABLE_FAILED: 'Failed to update table {{tableName}}: {{error}}',
  OTS_TABLE_UPDATED: 'Successfully updated table {{tableName}}',
  OTS_TABLE_ALREADY_DELETED: 'Table {{tableName}} already deleted or does not exist',
  OTS_DELETE_TABLE_FAILED: 'Failed to delete table {{tableName}}: {{error}}',
  OTS_TABLE_DELETED: 'Successfully deleted table {{tableName}}',
  CONTEXT_NO_IAC_FILE: 'No IaC file found. Tried: {{attemptedList}}',
  CONTEXT_NOT_FOUND: 'No context found',
  CONTEXT_IAC_REQUIRES_CONTEXT: 'Context must be set before setting IAC',
  RUNTIME_UNSUPPORTED_STANDARD: 'Unsupported standard runtime: {{standardRuntime}}',
  SAAS_BACKEND_SET_STAGE_FIRST: 'SaaS state backend: call loadState() first to set stage',
  SAAS_BACKEND_NO_DEPLOYMENT: 'SaaS state backend: no deployment available, call loadState() first',
  SCF_RESOLVE_UIN_FAILED: 'Failed to resolve Tencent Cloud account Uin for resource tagging',
  VOLC_APIGW_CREATE_FAILED: 'API Gateway {{gatewayId}} creation failed{{reason}}',
  VOLC_APIGW_DISAPPEARED: 'API Gateway {{gatewayId}} disappeared while waiting for Running',
  VEFAAS_RELEASE_FAILED: 'veFaaS function {{functionId}} release failed',
  VEFAAS_TIMEOUT_DELETED: 'Timed out waiting for veFaaS function {{functionId}} to be deleted',
  VEFAAS_CREATE_NO_ID: 'CreateFunction did not return a function Id for {{functionName}}',
  IAC_FILE_NOT_FOUND: 'File does not exist at path: {{path}}',
  RESOURCE_EVENT_NOT_FOUND: 'Event not found for logical ID: {{logicalId}}',
  APIGW_GROUP_OWNED_REUSE: 'API group {{groupName}} found and owned by this stack, reusing',
  APIGW_GROUP_ADOPT_REFUSED:
    'API group {{groupName}} already exists but is not owned by this stack (missing {{tag}} tag). Refusing to adopt — resolve manually.',
  APIGW_GROUP_CONFLICT_ADOPT:
    'API group {{groupName}} exists after create conflict and carries ownership tag ({{tag}}), adopting idempotently',
  APIGW_GROUP_INFO_AFTER_CREATE_FAILED: 'Failed to get API group info after creation: {{error}}',
  APIGW_GROUP_NO_SUBDOMAIN_CDN: 'API Gateway group {{groupName}} has no subDomain for CDN origin',
  APIGW_GROUP_INFO_AFTER_UPDATE_FAILED: 'Failed to get API group info after update: {{error}}',
  APIGW_DOMAIN_UNCHANGED_SKIP:
    'Domain configuration unchanged and previously bound, skipping DNS verification',
  RESOURCE_DATABASE_NOT_FOUND: 'Database not found for logical ID: {{logicalId}}',
  EXECUTOR_STATE_NOT_FOUND: 'State not found for {{logicalId}}',
  RESOURCE_INSTANCE_ID_NOT_FOUND: 'Instance ID not found in state for {{logicalId}}',
  DATABASE_TYPE_UNSUPPORTED: 'Unsupported database type: {{type}}',
  RESOURCE_OWNERSHIP_TAG_ADOPT:
    '{{resourceType}}ES app {{name}} exists and carries ownership tag ({{tag}}), adopting idempotently',
  REFRESH_STATE_ES_APP: 'Failed to refresh state for ES app: {{appId}}',
  REFRESH_STATE_RDS_INSTANCE: 'Failed to refresh state for RDS instance: {{instanceId}}',
  RESOURCE_TYPE_UNSUPPORTED: 'Unsupported resource type: {{type}}',
  ES_DB_TYPE_VERSION_UNSUPPORTED: 'Unsupported ES database type/version: {{type}}-{{version}}',
  RESOURCE_FUNCTION_NOT_FOUND: 'Function not found for logical ID: {{logicalId}}',
  FC3_UPLOADING_CODE: 'Uploading {{zipPath}} ({{size}} MiB) to OSS bucket {{bucketName}}',
  FC3_BOOTSTRAP_BUCKET_FAILED:
    'Could not prepare OSS bucket {{bucketName}} for FC3 code. Check connectivity and permissions to read or create the bucket.',
  OSS_UPLOAD_PROGRESS: 'Uploading {{objectKey}} to OSS ({{percent}}%)',
  OSS_UPLOAD_RETRY:
    'OSS upload of {{objectKey}} interrupted ({{reason}}). Retry {{retry}} of {{max}} in {{delay}} ms.',
  OSS_UPLOAD_FAILED:
    'OSS upload of {{objectKey}} failed on attempt {{attempts}}. {{reason}}. Run si deploy again after resolving the issue.',
  OSS_UPLOAD_ABORT_FAILED:
    'Could not abort the OSS upload of {{objectKey}}. Check oss:AbortMultipartUpload permissions and remove any unfinished parts for this upload.',
  OSS_UPLOAD_DENIED: 'OSS denied access. Check credentials and oss:PutObject permissions',
  OSS_UPLOAD_TIMEOUT: 'The OSS request timed out',
  OSS_UPLOAD_NETWORK: 'The connection to OSS failed',
  OSS_UPLOAD_UNAVAILABLE: 'OSS is busy or temporarily unavailable',
  OSS_UPLOAD_INVALID: 'Check the local archive and the OSS request settings',
  FC3_HTTP_TRIGGER_DEPENDENT_CLEANUP:
    "HTTP trigger '{{triggerName}}' should be deleted before reaching dependent resource cleanup",
  FC3_CREATE_RECOVERABLE_RECONCILE:
    'Create function returned recoverable error for {{functionName}}, reconciling with provider state: {{error}}',
  FC3_FAILED_AFTER_CREATE:
    'FC3 function {{functionName}} is in Failed state after create (reason: {{reason}})',
  FC3_FOUND_AFTER_CREATE_RECONCILE:
    'Function {{functionName}} found after create error reconciliation, continuing deployment flow',
  FC3_FOUND_AFTER_DELAYED_RECONCILE:
    'Function {{functionName}} found after delayed reconciliation, continuing deployment flow',
  REFRESH_STATE_FUNCTION: 'Failed to refresh state for function: {{name}}',
  RESOURCE_BUCKET_NOT_FOUND: 'Bucket not found for logical ID: {{logicalId}}',
  RDS_DB_TYPE_VERSION_UNSUPPORTED: 'Unsupported RDS database type/version: {{type}}-{{version}}',
  RESOURCE_TABLE_NOT_FOUND: 'Table not found for logical ID: {{logicalId}}',
  REFRESH_STATE_TABLE: 'Failed to refresh state for table: {{tableName}}',
  OTS_TABLE_MISSING_SKIP_DELETE:
    'Table {{tableName}} in instance {{instanceId}} not found in provider, skipping deletion',
  OTS_TABLE_TYPE_UNSUPPORTED: 'Unsupported table type: {{type}}',
  OTS_ATTRIBUTE_NOT_FOUND: 'Attribute not found for key: {{key}}',
  LOCAL_HANDLER_NOT_FOUND:
    'Handler "{{handlerMethod}}" not found or is not a function in {{handlerPath}}',
  LOCAL_EXECUTION_TIMEOUT: 'Function execution timed out after {{timeoutMs}}ms',
  LOCAL_FUNCTION_NOT_FOUND: 'Function not found',
  LOCAL_FUNCTION_CODE_MISSING: 'Function code configuration not found',
  LOCAL_FUNCTION_EXECUTION_FAILED: 'Function execution failed',
  LOCAL_HTTP_PROVIDER_UNSUPPORTED:
    'Local HTTP invocation is not supported for provider {{provider}}',
  LOCAL_VOLCENGINE_MODE_UNSUPPORTED:
    'Local veFaaS HTTP invocation supports node14/v1 and node20/v1 code packages only (function: {{functionName}}). Containers, native runtimes and other languages are not simulated.',
  LOCAL_VOLCENGINE_BINARY_UNSUPPORTED:
    'Local veFaaS HTTP invocation supports UTF-8 request bodies only. Binary bodies containing invalid UTF-8 are not simulated; no base64 event contract is assumed.',
  LOCAL_VOLCENGINE_INVALID_RESPONSE:
    'Invalid local veFaaS response: return an object with an optional integer statusCode (200-599), string-valued headers and a string body. Binary responses are not simulated.',
  LOCAL_EVENT_TYPE_UNSUPPORTED: 'Local event endpoints support API_GATEWAY triggers only.',
  LOCAL_SCF_EVENT_UNSUPPORTED:
    'Local SCF simulation covers the function-owned function URL, not API Gateway events (no Tencent API Gateway is deployed). Invoke the function URL at /si_functions/<function-key>/<path>.',
  LOCAL_SCF_MODE_UNSUPPORTED:
    'Local SCF HTTP invocation supports {{runtimes}} code packages only (function: {{functionName}}). Containers, Web Functions and other languages are not simulated.',
  LOCAL_SCF_BINARY_REQUEST_UNSUPPORTED:
    'Local SCF HTTP invocation supports UTF-8 request bodies only. The function-URL event carries no isBase64Encoded field, so binary bodies are not simulated.',
  LOCAL_SCF_BINARY_RESPONSE_UNSUPPORTED:
    'Local SCF responses do not support binary bodies: the function-URL response carries no isBase64Encoded field, so isBase64Encoded responses are not simulated.',
  LOCAL_SCF_INVALID_RESPONSE:
    'Invalid local SCF response: return a string or JSON object, or an object with an optional integer statusCode (200-599), string-valued headers and a string body.',
  LOCAL_PORT_CLOSED: 'Port closed before receiving response',
  LOCAL_WORKER_EXITED: 'Worker stopped with exit code {{code}}',
  REFRESH_STATE_BUCKET: 'Failed to refresh state for bucket: {{name}}',
  RESOURCE_SPACE_ID_NOT_FOUND: 'Space ID not found in state for {{logicalId}}',
  REFRESH_STATE_ES_SPACE: 'Failed to refresh state for ES space: {{spaceId}}',
  IAM_POLICY_READ_INVALID: 'Invalid policy document returned for: {{policyName}}',
  SCF_HTTP_TRIGGER_ID_UNAVAILABLE:
    'Cannot record the cloud-assigned HTTP trigger identity for function: {{functionName}}',
  SCF_HTTP_TRIGGER_ALREADY_ATTACHED:
    'HTTP trigger {{triggerName}} already attached to {{functionName}}, skipping creation',
  SCF_HTTP_TRIGGER_ALREADY_EXISTS:
    'HTTP trigger {{triggerName}} already exists on {{functionName}}, continuing: {{error}}',
  SCF_HANDLER_IMMUTABLE:
    'Handler is immutable in Tencent SCF and cannot be changed on update ({{oldHandler}} -> {{newHandler}}). Delete and recreate the function instead.',
  SCF_RUNTIME_IMMUTABLE:
    'Runtime is immutable in Tencent SCF and cannot be changed on update ({{oldRuntime}} -> {{newRuntime}}). Delete and recreate the function instead.',
  RESOURCE_CLUSTER_ID_NOT_FOUND: 'Cluster ID not found in state for {{logicalId}}',
  REFRESH_STATE_CLUSTER: 'Failed to refresh state for cluster: {{clusterId}}',
  VOLC_BACKEND_FUNCTION_ID_UNRESOLVED:
    'Cannot resolve veFaaS function Id for backend {{backend}} (functions.{{functionKey}} has no functionId in state). Deploy the function first.',
  VOLC_APIGW_NETWORK_REQUIRED:
    'events.{{eventKey}}: network (vpc_id + subnet_ids) is required to create the API Gateway instance — add it to the event config',
  VOLC_APIGW_ADOPT_REFUSED:
    'API Gateway {{gatewayName}} already exists but is not owned by this stack (missing {{tag}} tag). Refusing to adopt — resolve manually.',
  VOLC_APIGW_CREATE_OR_REUSE_FAILED: 'Failed to create or reuse an API Gateway instance',
  VOLC_EXTERNAL_ROLE_SKIP_DELETE:
    'Skipping deletion of external IAM role: {{roleName}} (managed externally)',
  CONFIRMATION_STDIN_NOT_TTY:
    'Interactive confirmation required but stdin is not a TTY. Use --auto-approve (-y) to skip confirmation in non-interactive environments.',
  RUNTIME_NOT_SUPPORTED_FOR_PROVIDER:
    'Runtime {{runtime}} is not supported for provider {{provider}}. Supported providers for this runtime: {{supportedProviders}}',
  VOLC_API_FAILED: 'Volcengine {{service}} failed: {{code}}: {{message}}',
  VOLC_API_REQUEST_ID: ' (RequestId: {{requestId}})',
  HUAWEI_DEPLOY_NOT_IMPLEMENTED:
    'Huawei deployment is not yet implemented. The provider currently generates HCL templates but does not deploy them. Please use Aliyun or Tencent providers, or contribute Huawei deployment support.',
  CONTEXT_REGION_DEPRECATED:
    'Warning: ROS_REGION_ID environment variable is deprecated. Please use SI_REGION instead.',
  SHOW_CAT_FUNCTIONS: 'Functions',
  SHOW_CAT_API_GATEWAY: 'API Gateway',
  SHOW_CAT_STORAGE: 'Storage',
  SHOW_CAT_DATABASES: 'Databases',
  SHOW_CAT_DNS: 'DNS Records',
  SHOW_CAT_OTHER: 'Other Resources',
  SHOW_TIME_JUST_NOW: 'just now',
  SHOW_TIME_DAYS_AGO: '{{count}} day(s) ago',
  SHOW_TIME_HOURS_AGO: '{{count}} hour(s) ago',
  SHOW_TIME_MINUTES_AGO: '{{count}} minute(s) ago',

  // ===== Issue #251: CLI help text (commander) =====
  CMD_ROOT_DESC: 'CLI for ServerlessInsight',
  CMD_LOGIN_DESC: 'authenticate with ServerlessInsight Console',
  CMD_LOGOUT_DESC: 'revoke API key and clear local credentials',
  CMD_WHOAMI_DESC: 'show current login status',
  CMD_SHOW_DESC: 'show deployed resources from state',
  CMD_VALIDATE_DESC: 'validate serverless Iac yaml',
  CMD_DIFF_DESC: 'show changes between your config and the live cloud',
  CMD_PLAN_REMOVED:
    'the plan command has been removed; use the diff command instead — it accepts the same options and arguments.',
  CMD_DEPLOY_DESC: 'deploy serverless Iac yaml',
  CMD_DESTROY_DESC: 'destroy serverless stack',
  CMD_LOCAL_DESC:
    'run Serverless application locally for debugging (uses no state backend — no login or cloud state involved)',
  CMD_FORCE_UNLOCK_DESC: 'manually remove a stuck lock (use with caution)',
  OPT_SI_API_KEY_EXISTING: 'authenticate with an existing API key',
  OPT_FILE:
    'specify the yaml file; omitted, the first of {{files}} found in the working directory is used (a directory is searched for these names)',
  OPT_FILE_REMOTE_REQUIRED:
    'specify the yaml file (required for remote backends); omitted, the first of {{files}} found in the working directory is used',
  OPT_STAGE: 'specify the stage; omitted, "default" is used',
  OPT_REGION: 'specify the region',
  OPT_PROVIDER: 'specify the provider: {{values}}',
  OPT_ACCESS_KEY_ID: 'specify the AccessKeyId',
  OPT_ACCESS_KEY_SECRET: 'specify the AccessKeySecret',
  OPT_SECURITY_TOKEN: 'specify the SecurityToken',
  OPT_NO_REFRESH: 'skip live cloud probing; diff config against state only (no drift detection)',
  OPT_SI_API_KEY: 'ServerlessInsight API key (overrides SI_API_KEY env)',
  OPT_ORG:
    'Console org slug (lowercase letters, digits, hyphens; e.g. my-org). Assertion: the key must belong to this org',
  OPT_LINE:
    'Console line: {{values}}. Omitted, it is inferred from the API key line segment, the yml org, the active profile, or an interactive prompt',
  HELP_ROOT_EXAMPLES:
    'Typical workflow:\n  si login                                        authenticate, then the profile is stored locally\n  si diff -f serverlessinsight.yml -s prod        preview changes before deploying\n  si deploy -f serverlessinsight.yml -s prod      deploy the stack\n  si show                                         inspect what is deployed\n  si destroy                                      tear the stack down\n\nSaaS state commands use Console credentials: run si login once, or pass --si-api-key where the command supports it. Run si <command> --help for the full option list.',
  // ── si config ──
  CMD_CONFIG_DESC: 'manage config sets and secrets in SI SaaS',
  CMD_CONFIG_LIST_DESC: 'List config sets for the yaml app',
  CMD_CONFIG_SHOW_DESC: 'Show active and inherited values and the masked draft diff',
  CMD_CONFIG_SET_DESC: 'Set one draft item using a hidden prompt or --stdin',
  CMD_CONFIG_VERSIONS_DESC: 'List released versions and identify the active version',
  CMD_CONFIG_RELEASE_DESC: 'Release the complete draft as a new active version',
  CMD_CONFIG_ROLLBACK_DESC: 'Activate an existing version of this set',
  CMD_CONFIG_DISCARD_DESC: 'Discard the complete draft without changing active values',
  CMD_CONFIG_DELETE_DESC: 'Delete an override from the draft',
  OPT_CONFIG_TYPE: 'Item type: string | number | boolean | json | yaml | text | secret',
  OPT_CONFIG_SCOPE: 'Target config set scope: org | app | service | stage',
  OPT_CONFIG_DESCRIPTION: 'Optional description for the config item',
  OPT_CONFIG_STDIN: 'Read the value from stdin instead of the hidden prompt',
  OPT_CONFIG_VERSION: 'Target version number',
  OPT_CONFIG_REVISION: 'Require the revision displayed by show',
  CONFIG_DRAFT: 'Draft',
  CONFIG_ACTIVE: 'Active',
  CONFIG_UNRELEASED: 'Unreleased',
  CONFIG_SCOPE_CONFLICT: 'Use --stage for a stage set. Omit it for org, app and service scopes.',
  CONFIG_SET_NAME_REQUIRED: 'Specify a single config set name, for example db.',
  CONFIG_LEGACY_COMMAND:
    'Use si config release <name> for a draft or si config rollback <name> --to N for an existing version.',
  CONFIG_REVIEW_AGAIN: 'The revision changed or is unavailable. Run si config show again.',
  CONFIG_SET_VALUE_PROMPT: 'Value (hidden input): ',
  CONFIG_SET_STDIN_NOT_TTY:
    'Cannot prompt for hidden input on a non-interactive terminal — pass --stdin to pipe the value',
  CONFIG_SET_REF_INVALID: 'Config reference "{{ref}}" must be <name>.<key>',
  CONFIG_SET_INVALID_TYPE:
    'Invalid config item type "{{type}}" — expected one of: string, number, boolean, json, yaml, text, secret',
  CONFIG_SET_INVALID_SCOPE:
    'Invalid config scope "{{scope}}" — expected one of: org, app, service, stage',
  CONFIG_VERSION_INVALID: 'Invalid version "{{version}}" — expected a positive integer',
  CONFIG_SET_AMBIGUOUS:
    'Multiple config sets named "{{name}}" match ({{matches}}) — pass --stage or --scope to disambiguate',
  CONFIG_SET_VALUE_EMPTY: 'Config value is empty — nothing to set',
  CONFIG_SET_NO_SERVICE:
    'Config sets need a service context: app "{{app}}" / service "{{service}}" not found in SI SaaS',
  CONFIG_SET_NOT_FOUND: 'Config set "{{name}}" not found',
  CONFIG_SET_MERGED: 'Saved {{ref}} to the draft of {{name}}',
  CONFIG_SET_CREATED: 'Created a draft for {{name}} [{{scope}}]',
  CONFIG_LIST_NO_APP:
    'App "{{app}}" does not exist in SI SaaS yet — deploy once or create it in the Console first',
  CONFIG_LIST_EMPTY: 'No config sets found for this app',
  CONFIG_LIST_ROW: '{{name}}  active={{active}}  revision={{revision}}  {{draft}}',
  CONFIG_VERSIONS_ROW: 'v{{version}}  {{active}}  items={{items}}  {{when}}  {{by}}  {{summary}}',
  CONFIG_RELEASED:
    '{{name}}  {{from}} → {{to}}. The SDK updates on its next successful refresh. Redeploy to update injected values.',
  CONFIG_DISCARDED: 'Discarded the draft of {{name}}',
  CONFIG_KEY_DELETED: 'Removed {{ref}} from the draft of {{name}}',
  CONFIG_RESOLVE_REQUIRES_SAAS:
    'This yaml uses ${config_sets.*} references — deploy-time resolution requires the SI SaaS state backend (type: SAAS) and credentials',
  CONFIG_RESOLVING_REFS: 'Resolving {{count}} config-set reference(s) from SI SaaS…',
  CONFIG_REFS_RESOLVED: 'Resolved {{count}} config-set reference(s)',
  CONFIG_ITEM_NOT_FOUND:
    'Config references failed to resolve:\n  {{refs}}\nSearched scopes: {{scopes}}. Check the names in the Console or the API key scope binding.',
  CONFIG_REF_APPLIED: 'Config ref applied at {{field}}: {{ref}}@v{{version}}',
  CONFIG_RUNTIME_KEY_ISSUED: 'Runtime config key issued (rotated={{rotated}})',
  CONFIG_RUNTIME_TOKEN_INJECTED:
    'SI_CONFIG_TOKEN / SI_CONSOLE_URL injected into function environments',
  CONFIG_LOCAL_RESOLVE_FAILED:
    'Config refs not resolved for local run: {{reason}} — the snapshot file was not written',
  CONFIG_LOCAL_SNAPSHOT_WRITTEN: 'Local config snapshot written to {{file}} ({{count}} entries)',
  OPT_AUTO_APPROVE: 'skip interactive approval of plan before deploying',
  OPT_PARAMETER: 'override parameters',
  OPT_DEBUG: 'enable debug mode',
  OPT_WATCH: 'enable file watch',
  OPT_STRICT_PREFIX:
    'route requests only via /SI_* prefixes (disable direct resolution of production-shaped URLs)',

  // ===== Issue #250: agent-friendly CLI surface =====
  CMD_SCHEMA_DESC: 'export the IaC JSON Schema used for validation (draft-07, self-contained)',
  OPT_SCHEMA_OUTPUT: 'write the JSON Schema to a file instead of stdout',
  OPT_JSON: 'output the result as machine-readable JSON to stdout (logs stay on stderr)',
  OPT_NO_COLOR: 'disable colored output (also honors the NO_COLOR environment variable)',
  SCHEMA_WRITTEN_TO: 'JSON Schema written to: {{path}}',
  ERROR_CODE: 'Error code: {{code}}',
};
