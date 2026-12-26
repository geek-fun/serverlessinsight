export const zhCN = {
  STATE_STORAGE_PROVIDER_UNSUPPORTED:
    'State 存储不支持云厂商 {{provider}}。请将 storageProvider 配置为 aliyun（OSS）、tencent（COS）或 volcengine（TOS）。',
  PLAN_SENSITIVE_VALUE: '(敏感值)',
  PLAN_NAS_NETWORK_REQUIRED:
    '{{logicalId}} 的 NAS 存储需要声明 VPC 网络或已有挂载目标记录。计划已停止，尚未创建任何资源。',
  APIGW_DOMAIN_READ_INVALID: '域名 {{domainId}} 的查询响应无效',
  APIGW_DOMAIN_CERTIFICATE_UPDATED: '已更新网关域名证书: {{domain}}',
  PLAN_DRIFT_EVENT_DOMAIN: '网关域名或证书与配置不一致或不存在',
  PLAN_DRIFT_HTTP_TRIGGER: 'HTTP 触发器与请求配置不同或已丢失',
  PLAN_DRIFT_FUNCTION_DOMAIN: '函数域名与请求配置不同或已丢失',

  PLAN_REPLACEMENT_REQUIRED:
    '{{logicalId}} 的 {{fields}} 变更需要替换资源。暂不支持自动替换，请显式迁移或重建资源。',
  PLAN_UPDATE_NOT_SUPPORTED:
    '无法更新 {{logicalId}} 的 {{fields}}：当前云厂商更新实现不支持这些属性。尚未执行任何变更。',
  PLAN_STATE_ONLY: '{{logicalId}} 已与云端一致，仅更新保存的配置意图。',

  // Validation messages
  VALIDATING_YAML: '正在验证 yaml...',
  YAML_VALID: 'Yaml 有效! 🎉',
  INVALID_YAML: '无效的 yaml: {{errors}}',
  LOG_COMMAND_INFO: '记录命令信息',

  // Deploy messages
  DEPLOYING_STACK: '正在部署资源栈...',
  STACK_DEPLOYED: '资源栈部署成功! 🎉',
  DEPLOYING_STACK_PUBLISHING_ASSETS: '正在部署资源栈，发布资源...',
  ASSETS_PUBLISHED: '资源发布成功! 🎉',
  FAILED_TO_DEPLOY_STACK: '部署资源栈失败: {{error}}',
  CLEANING_UP_TEMPORARY_ASSETS: '正在清理临时资源...',
  ASSETS_CLEANED_UP: '资源清理完成!♻️',
  FAILED_TO_CLEANUP_ASSETS:
    '清理资源失败，这不会影响部署结果，但为了避免潜在成本，您可以删除临时存储桶: {{bucketName}}，错误详情:{{error}}',

  // Stack operations
  CREATING_STACK_ID: '创建中，资源栈ID: {{stackId}}',
  UPDATING_STACK_ID: '更新中，资源栈ID: {{stackId}}',
  UPDATE_COMPLETELY_SAME_STACK: '栈完全相同，更新跳过',
  STACK_STATUS: '资源栈状态: {{status}}',
  UPDATE_STACK_DEPLOYING: '更新资源栈: {{stackName}} 部署中... ',
  STACK_UPDATE_SUCCESS: '资源栈更新成功! 栈名称:{{stackName}}, 栈ID:{{stackId}}',
  CREATE_STACK_DEPLOYING: '创建资源栈: {{stackName}} 部署中... ',
  CREATE_STACK_SUCCESS: '资源栈创建成功! 栈名称:{{stackName}}, 栈ID:{{stackId}}',
  STACK_NOT_EXISTS_SKIPPED: '资源栈: {{stackName}} 不存在，已跳过! 🚫',
  STACK_DELETED: '资源栈: {{stackName}} 已删除!🗑 ',
  STACK_DELETE_FAILED: '资源栈: {{stackName}} 删除失败! ❌, 错误: {{error}}',
  DESTROYING_STACK: '正在销毁资源栈: 供应商: {{provider}}, 地区: {{region}}...',

  // Asset messages
  FOLDER_COMPRESSED_TO: '文件夹已压缩至: {{zipPath}}',
  FAILED_TO_COMPRESS_FOLDER: '压缩文件夹失败: {{error}}',
  BUCKET_NOT_EXISTS_CREATING: '存储桶: {{bucketName}} 不存在，正在创建...',
  NO_ASSETS_TO_PUBLISH: '没有要发布的资源，已跳过!',
  UPLOAD_FILE_SUCCESS: '上传文件: {{source}} 到存储桶: {{bucketName}} 成功!',
  NO_ASSETS_TO_CLEANUP: '没有要清理的资源，已跳过!',
  CLEANUP_FILE_SUCCESS: '从存储桶: {{bucketName}} 清理文件: {{objectKey}} 成功!',
  CLEANUP_BUCKET_SUCCESS: '清理存储桶: {{bucketName}} 成功!',

  // Variable warnings
  VARIABLE_NOT_FOUND: '变量 "{{key}}" 在 vars 或 parameters 中未找到，使用空字符串',
  STAGE_VARIABLE_NOT_FOUND: '阶段变量 "{{key}}" 在阶段 "{{stage}}" 中未找到，使用空字符串',

  // Local server messages
  LOCAL_SERVER_ALREADY_RUNNING: '本地服务器已在 http://localhost:{{port}} 上运行',
  LOCAL_SERVER_LISTENING: '本地服务器正在监听 http://localhost:{{port}}',
  LOCAL_SERVER_NOT_RUNNING: '本地服务器未运行',
  LOCAL_SERVER_STOPPED: '本地服务器已停止',
  LOCAL_GATEWAY_ERROR: '本地网关错误',
  ERROR_STOPPING_LOCAL_SERVER: '停止本地服务器时出错',
  RUN_LOCAL_STARTING:
    '启动本地运行: stage={{stage}} debug={{debug}} watch={{watch}} strictPrefix={{strictPrefix}}',
  LOCAL_DIRECT_RESOLUTION_ENABLED:
    '直连 URL 解析已启用: 生产形态的网关 URL 无需 /SI_EVENTS/ 前缀即可分发（aliyun）',
  LOCAL_GATEWAY_AMBIGUOUS_TRIGGERS:
    '多个事件声明了相同的网关触发器 — 请使用 /SI_EVENTS/<key>/ 前缀区分: {{details}}',
  LOCAL_BUCKET_INDEX_NOT_FOUND: '存储桶中未找到网站索引文档',
  LOCAL_BUCKET_FILE_NOT_FOUND: '存储桶中未找到文件',
  LOCAL_TIMER_SCHEDULED:
    "本地定时器 '{{triggerName}}' 已为函数 '{{functionName}}' 调度（cron: {{cron}}，UTC）",
  LOCAL_TIMER_FIRED: "本地定时器 '{{triggerName}}' 正在触发函数 '{{functionName}}'...",
  LOCAL_TIMER_DISABLED: "本地定时器 '{{triggerName}}' 已停用（enable: false），跳过调度",
  LOCAL_TIMER_INVALID_CRON: "本地定时器 '{{triggerName}}' 的 cron '{{cron}}' 非法，跳过调度",

  // Function execution
  FUNCTION_REQUEST_RECEIVED: '本地服务器收到函数请求 -> {{method}} {{identifier}} ',
  INVOKING_WORKER_WITH_EVENT_TYPE: '使用事件类型调用工作进程: {{eventType}} 和上下文',
  WORKER_CODE_DIR: '工作进程代码目录: {{codeDir}}, 处理器: {{handler}}',
  FUNCTION_EXECUTION_RESULT: '函数执行结果: {{result}}',
  FUNCTION_EXECUTION_ERROR: '函数执行错误: {{error}}',
  INVOKING_FC_FUNCTION_WITH_ALIYUN_EVENT: '使用阿里云事件格式调用 FC 函数',

  // Event trigger
  EVENT_TRIGGER: '事件触发器 {{triggers}}, 请求方法: {{method}}, 请求 url: {{url}}',

  // Bucket operations
  BUCKET_REQUEST_RECEIVED: '本地服务器收到存储桶请求 -> {{method}} {{identifier}} {{url}}',
  ERROR_LISTING_DIRECTORY: '列出目录时出错: {{error}}',
  ERROR_GETTING_ALL_FILES: '获取所有文件时出错: {{error}}',
  ERROR_LISTING_BUCKET_FILES: '列出存储桶文件时出错: {{error}}',
  ERROR_READING_FILE: '读取文件时出错: {{error}}',

  // Bootstrap messages
  ERROR_GENERAL: '错误: {{error}}',
  FAILED_TO_SEND_ERROR_RESPONSE: '发送错误响应失败: {{error}}',
  RESPONSE_SENT_SUCCESSFULLY: '响应发送成功',
  ERROR_SENDING_RESPONSE: '发送响应时出错: {{error}}',

  // Command errors
  COMMAND_FAILED: '命令 "{{commandName}}" 执行失败:\n{{error}}',
  STACK_TRACE: '堆栈跟踪:\n{{stack}}',

  // Debug/Test messages
  RESULT: '结果: {{result}}',

  // Function runner
  FUNCTION_LOG_FORMAT: '{{timestamp}} {{requestId}} [{{level}}] {{message}}',

  // Plan command messages
  PLAN_COMMAND_TENCENT_ONLY: 'Plan 命令目前仅支持腾讯云提供商',
  GENERATING_PLAN_FOR_SCF: '正在为腾讯云 SCF 资源生成计划...',
  GENERATING_PLAN_FOR_PROVIDER: '正在为{{provider}}资源生成计划...',
  PROVIDER_ALIYUN: '阿里云',
  PROVIDER_TENCENT: '腾讯云',
  DEPLOYMENT_PLAN: '部署计划',
  NO_CHANGES_INFRASTRUCTURE_UP_TO_DATE: '无变更。基础设施已是最新状态。',
  CREATE: '创建',
  UPDATE: '更新',
  DELETE: '删除',
  NO_CHANGE: '无变更',
  RESOURCES_TO_BE_CREATED: '待创建的资源',
  RESOURCES_TO_BE_UPDATED: '待更新的资源',
  RESOURCES_TO_BE_DELETED: '待删除的资源',
  RESOURCES_UNCHANGED: '未变更的资源',
  DRIFTED: '已漂移',
  REMOTE_CONFIG_DIFFERS: '远程配置与状态不同',
  CHANGES: '变更',
  PLAN: '计划',
  TO_CREATE: '待创建',
  TO_UPDATE: '待更新',
  TO_DELETE: '待删除',
  UNCHANGED: '未变更',
  ACTIONS: '个操作',
  GENERATING_PLAN: '正在生成部署计划...',
  PLAN_GENERATED: '计划已生成，共有',
  EXECUTING_PLAN: '正在执行部署计划...',
  DEPLOY_CONFIRMATION: '是否执行这些操作？(yes/no): ',
  DEPLOY_CANCELLED: '部署已取消。',
  PLAN_WILL_CREATE: '将被创建',
  PLAN_WILL_UPDATE: '将就地更新',
  PLAN_WILL_DESTROY: '将被销毁',
  PLAN_WILL_RECREATE: '将被重建',
  PLAN_NO_CHANGES: '无变更',
  PLAN_HEADER: 'ServerlessInsight 将执行以下操作:',
  PLAN_SUMMARY:
    '计划: 新增 {{addCount}}，变更 {{modifyCount}}，移除 {{removeCount}}，重建 {{recreateCount}}，无变更 {{unchangedCount}}。',
  PLAN_UNCHANGED_ATTRS: '({{count}} 个未变更属性已隐藏)',
  PLAN_COMPUTED_VALUE: '(部署后可知)',
  PLAN_ARRAY_ENTRY_SUMMARY: '(+{{added}} / -{{removed}})',
  PLAN_REVERT_ANNOTATION: '(云端已改，将按配置恢复)',
  PLAN_DRIFTED_MARKER: '（云端已漂移——与本配置不一致，将按配置纠正）',
  PLAN_LIVE_READ_FAILED: '读取 {{logicalId}} 云端状态失败，计划已停止: {{error}}',
  PLAN_DRIFT_ROLE_MISSING: '云端 IAM 角色缺失',
  PLAN_DRIFT_ROLE_POLICY: '云端 IAM 角色策略被修改',
  PLAN_DRIFT_LOGSTORE: '云端函数日志资源被修改',
  PLAN_DRIFT_SG_RULES: '云端安全组规则被修改',
  PLAN_DRIFT_NAS_MOUNT: '云端 NAS 挂载点被删除',
  PLAN_DRIFT_TLS_TOPIC: '云端日志主题配置被修改',
  PLAN_DRIFT_CLS_TOPIC: '云端日志主题配置被修改',
  PLAN_DRIFT_TRIGGERS: '云端 API 触发器被修改',
  RESOURCE_EXISTS_NOT_OWNED:
    '{{resourceType}} {{resourceName}} 已存在于云端但归属本 stack（缺少 {{tagKey}} 标签），拒绝创建——请手动处理。',
  RESOURCE_EXISTS_NOT_OWNED_ADOPT:
    '{{resourceType}} {{resourceName}} 已存在于云端但归属本 stack（缺少 {{tagKey}} 标签），拒绝收养——请手动处理。',
  TABLESTORE_EXISTS_UNVERIFIABLE:
    '表 {{tableName}} 已存在于云端但无法校验归属（Tablestore 不支持表级标签），拒绝收养——请手动处理。',
  TABLESTORE_EXISTS_UNVERIFIABLE_PROBE:
    '表 {{tableName}} 已存在于云端但无法校验归属（无表级标签），拒绝收养——请手动处理。',
  TAINTED_RECOVERY_SKIP_CREATE:
    '{{resourceType}} {{resourceName}} 已存在（tainted 恢复），跳过创建并刷新状态',
  OWNERSHIP_VERIFYING: '{{resourceType}} {{resourceName}} 已存在，正在校验归属标签后收养',

  // TDSQL-C 数据库消息
  TDSQL_CLUSTER_CREATION_INITIATED: 'TDSQL-C 集群创建已启动',
  TDSQL_CLUSTER_CREATION_FAILED: '创建 TDSQL-C 集群失败',
  TDSQL_CLUSTER_NO_ID_RETURNED: '创建 TDSQL-C 集群失败：未返回集群 ID',
  TDSQL_CLUSTER_READY: 'TDSQL-C 集群已就绪: {{clusterId}}',
  TDSQL_CLUSTER_ERROR_STATE: 'TDSQL-C 集群处于错误状态: {{status}}',
  TDSQL_CLUSTER_WAITING: '等待 TDSQL-C 集群就绪: {{clusterId}} (状态: {{status}})',
  TDSQL_CLUSTER_TIMEOUT_READY: '等待 TDSQL-C 集群就绪超时: {{clusterId}}',
  TDSQL_CLUSTER_NOT_FOUND: '未找到 TDSQL-C 集群: {{clusterId}}',
  TDSQL_CLUSTER_GET_FAILED: '获取 TDSQL-C 集群失败',
  TDSQL_CLUSTER_UPDATED: 'TDSQL-C 集群已更新: {{clusterId}}',
  TDSQL_CLUSTER_UPDATE_FAILED: '更新 TDSQL-C 集群失败',
  TDSQL_CLUSTER_DELETION_INITIATED: 'TDSQL-C 集群删除已启动: {{clusterId}}',
  TDSQL_CLUSTER_DELETED: 'TDSQL-C 集群已删除: {{clusterId}}',
  TDSQL_CLUSTER_DELETE_FAILED: '删除 TDSQL-C 集群失败',
  TDSQL_CLUSTER_BEING_DELETED: 'TDSQL-C 集群正在删除: {{clusterId}}',
  TDSQL_CLUSTER_WAITING_DELETE: '等待 TDSQL-C 集群删除: {{clusterId}} (状态: {{status}})',
  TDSQL_CLUSTER_TIMEOUT_DELETE: '等待 TDSQL-C 集群删除超时: {{clusterId}}',

  // RDS 数据库消息
  RDS_INSTANCE_CREATION_INITIATED: 'RDS 实例创建已启动',
  RDS_INSTANCE_CREATION_FAILED: '创建 RDS 实例失败: {{error}}',
  RDS_INSTANCE_NO_ID_RETURNED: '创建 RDS 实例失败：未返回实例 ID',
  RDS_INSTANCE_READY: 'RDS 实例已就绪: {{instanceId}}',
  RDS_INSTANCE_ERROR_STATE: 'RDS 实例处于错误状态: {{status}}',
  RDS_INSTANCE_WAITING: '等待 RDS 实例就绪: {{instanceId}} (状态: {{status}})',
  RDS_INSTANCE_TIMEOUT_READY: '等待 RDS 实例就绪超时: {{instanceId}}',
  RDS_INSTANCE_NOT_FOUND: '未找到 RDS 实例: {{instanceId}}',
  RDS_INSTANCE_GET_FAILED: '获取 RDS 实例失败: {{error}}',
  RDS_INSTANCE_UPDATED: 'RDS 实例已更新: {{instanceId}}',
  RDS_INSTANCE_UPDATE_FAILED: '更新 RDS 实例失败: {{error}}',
  RDS_INSTANCE_DELETION_INITIATED: 'RDS 实例删除已启动: {{instanceId}}',
  RDS_INSTANCE_DELETED: 'RDS 实例已删除: {{instanceId}}',
  RDS_INSTANCE_DELETE_FAILED: '删除 RDS 实例失败: {{error}}',
  RDS_INSTANCE_WAITING_DELETE: '等待 RDS 实例删除: {{instanceId}}',
  RDS_INSTANCE_TIMEOUT_DELETE: '等待 RDS 实例删除超时: {{instanceId}}',

  // Elasticsearch Serverless 消息
  ES_APP_CREATION_INITIATED: 'Elasticsearch Serverless 应用创建已启动',
  ES_APP_CREATION_FAILED: '创建 Elasticsearch Serverless 应用失败: {{error}}',
  ES_APP_NO_ID_RETURNED: '创建 Elasticsearch Serverless 应用失败：未返回应用 ID',
  ES_APP_READY: 'Elasticsearch Serverless 应用已就绪: {{appId}}',
  ES_APP_ERROR_STATE: 'Elasticsearch Serverless 应用处于错误状态: {{status}}',
  ES_APP_WAITING: '等待 Elasticsearch Serverless 应用就绪: {{appId}} (状态: {{status}})',
  ES_APP_TIMEOUT_READY: '等待 Elasticsearch Serverless 应用就绪超时: {{appId}}',
  ES_APP_NOT_FOUND: '未找到 Elasticsearch Serverless 应用: {{appId}}',
  ES_APP_GET_FAILED: '获取 Elasticsearch Serverless 应用失败: {{error}}',
  ES_APP_UPDATED: 'Elasticsearch Serverless 应用已更新: {{appName}}',
  ES_APP_UPDATE_FAILED: '更新 Elasticsearch Serverless 应用失败: {{error}}',
  ES_APP_DELETION_INITIATED: 'Elasticsearch Serverless 应用删除已启动: {{appName}}',
  ES_APP_DELETED: 'Elasticsearch Serverless 应用已删除: {{appName}}',
  ES_APP_DELETE_FAILED: '删除 Elasticsearch Serverless 应用失败: {{error}}',
  ES_APP_WAITING_DELETE: '等待 Elasticsearch Serverless 应用删除: {{appName}}',
  ES_APP_TIMEOUT_DELETE: '等待 Elasticsearch Serverless 应用删除超时: {{appName}}',

  // 腾讯云 Elasticsearch Serverless 消息
  TENCENT_ES_SPACE_CREATION_INITIATED: '腾讯云 ES Serverless 空间创建已启动',
  TENCENT_ES_SPACE_CREATION_FAILED: '创建腾讯云 ES Serverless 空间失败: {{error}}',
  TENCENT_ES_SPACE_NO_ID_RETURNED: '创建腾讯云 ES Serverless 空间失败：未返回空间 ID',
  TENCENT_ES_SPACE_READY: '腾讯云 ES Serverless 空间已就绪: {{spaceId}}',
  TENCENT_ES_SPACE_ERROR_STATE: '腾讯云 ES Serverless 空间处于错误状态: {{status}}',
  TENCENT_ES_SPACE_WAITING: '等待腾讯云 ES Serverless 空间就绪: {{spaceId}} (状态: {{status}})',
  TENCENT_ES_SPACE_TIMEOUT_READY: '等待腾讯云 ES Serverless 空间就绪超时: {{spaceId}}',
  TENCENT_ES_SPACE_NOT_FOUND: '未找到腾讯云 ES Serverless 空间: {{spaceId}}',
  TENCENT_ES_SPACE_GET_FAILED: '获取腾讯云 ES Serverless 空间失败: {{error}}',
  TENCENT_ES_SPACE_UPDATED: '腾讯云 ES Serverless 空间已更新: {{spaceId}}',
  TENCENT_ES_SPACE_UPDATE_FAILED: '更新腾讯云 ES Serverless 空间失败: {{error}}',
  TENCENT_ES_SPACE_DELETION_INITIATED: '腾讯云 ES Serverless 空间删除已启动: {{spaceId}}',
  TENCENT_ES_SPACE_DELETED: '腾讯云 ES Serverless 空间已删除: {{spaceId}}',
  TENCENT_ES_SPACE_DELETE_FAILED: '删除腾讯云 ES Serverless 空间失败: {{error}}',
  TENCENT_ES_SPACE_WAITING_DELETE: '等待腾讯云 ES Serverless 空间删除: {{spaceId}}',
  TENCENT_ES_SPACE_TIMEOUT_DELETE: '等待腾讯云 ES Serverless 空间删除超时: {{spaceId}}',

  // Partial failure messages
  PARTIAL_DEPLOYMENT_FAILURE:
    '⚠️  部署部分失败: {{successCount}} 个资源成功，但 {{failedResource}} 失败。',
  PARTIAL_FAILURE_STATE_SAVED: '已成功部署的资源状态已保存。再次运行 deploy 以重试失败的资源。',
  PARTIAL_FAILURE_NEXT_STEPS:
    '后续步骤: 1) 查看上面的错误, 2) 修复配置问题, 3) 再次运行 deploy 继续。',
  FAILED_TO_EXECUTE_ACTION: '执行 {{action}} 失败: {{logicalId}}: {{error}}',
  STATE_PERSISTED_AFTER_OPERATION: '{{action}} {{resourceId}} 后状态已持久化',

  // Lock messages
  ACQUIRING_LOCK: '正在获取状态锁...',
  LOCK_ACQUIRED: '锁已获取',
  LOCK_RELEASED: '✓ 锁已释放',
  LOCK_WAITING: '状态被 {{user}} 锁定（{{timeAgo}}）。等待获取锁...（第 {{attempt}} 次尝试）',
  LOCK_AUTO_RELEASED_DEAD_PROCESS:
    '自动释放已终止进程持有的过期锁（PID {{processId}}，主机 {{hostname}}）。锁由 {{user}} 于 {{acquiredAt}} 获取。',
  FAILED_TO_RELEASE_LOCK: '释放锁失败',
  NO_LOCK_FOUND: '未找到锁',
  LOCK_ID_MISMATCH: '锁 ID 不匹配。当前锁 ID 为 {{actualId}}，但您提供了 {{providedId}}',
  CURRENT_LOCK_INFO: '当前锁信息:',
  FORCE_UNLOCK_WARNING: '\n⚠️  警告: 强制解锁可能会导致状态损坏，如果另一个操作仍在运行！',
  FORCE_UNLOCK_CONFIRM: '您确定吗？(yes/no): ',
  FORCE_UNLOCK_CANCELLED: '强制解锁已取消',
  SAAS_FORCE_UNLOCK_NOT_SUPPORTED:
    'SaaS 模式下不支持通过 CLI 强制解锁。请在浏览器中打开 {{consoleUrl}}，从部署页面解锁该部署。',
  PLAN_COMMAND_NOT_SUPPORTED: '此提供商不支持生成部署计划',

  // Lock info formatting
  LOCK_INFO_HEADER: '锁信息:',
  LOCK_INFO_ID: '  ID:        {{id}}',
  LOCK_INFO_HELD_BY: '  持有者:   {{user}}',
  LOCK_INFO_PROCESS: '  进程:     si {{operation}} (PID {{processId}})',
  LOCK_INFO_HOST: '  主机:     {{hostname}}',
  LOCK_INFO_ACQUIRED: '  获取时间:  {{acquiredAt}} ({{timeAgo}})',
  LOCK_INFO_OPERATION: '  操作:     {{operation}}',
  LOCK_TIME_AGO_LESS_THAN_MINUTE: '不到一分钟前',
  LOCK_TIME_AGO_ONE_MINUTE: '1 分钟前',
  LOCK_TIME_AGO_MINUTES: '{{minutes}} 分钟前',
  LOCK_TIME_AGO_ONE_HOUR: '1 小时前',
  LOCK_TIME_AGO_HOURS: '{{hours}} 小时前',

  // API Gateway messages
  APIGW_GROUP_FOUND_REUSING: '找到现有 API 分组：{{groupName}}，将复用它',
  APIGW_LOG_ENABLED: '已为 API 网关 {{gatewayId}} 开启访问日志',
  APIGW_LOG_DISABLED: '已为 API 网关 {{gatewayId}} 关闭访问日志',
  APIGW_LOG_DISABLE_FAILED: '关闭 API 网关 {{gatewayId}} 访问日志失败：{{error}}',
  SLS_LOG_CONFIG_FOREIGN:
    '已存在的 PROVIDER 网关日志配置指向 {{slsProject}}/{{slsLogStore}}，保持不变',
  SLS_LOGSTORE_WAITING: '等待 SLS 日志库 {{project}}/{{logstore}} 就绪...',
  SHARED_SLS_PROJECT_IN_USE: '仍有 {{count}} 个日志库引用共享 SLS 项目 {{projectName}}，予以保留',
  SHARED_SLS_PROJECT_ADOPTED: '采用当前应用已有的共享 SLS 项目 {{projectName}}',
  REFRESH_CACHE_HIT: '刷新读缓存命中：{{key}}',
  PLAN_FUNCTION_ROLE_MISSING:
    '函数 {{functionName}} 的角色 {{roleName}} 在云端不存在；部署时将重建并重新绑定',
  PLAN_FUNCTION_ROLE_PROBE_FAILED:
    '函数 {{functionName}}（角色 {{roleName}}）的实时角色策略检查失败：{{error}}；计划已停止',
  PLAN_FUNCTION_NESTED_PROBE_FAILED:
    '函数 {{functionName}} 的嵌套资源探测失败：{{error}}；计划已停止',
  NESTED_LOGSTORE_RECREATED: '日志库 {{logstoreName}} 被带外删除，正在重建',
  NESTED_LOGSTORE_UPDATED: '日志库 {{logstoreName}} 属性已漂移，正在按 si 默认值更新',
  NESTED_TLS_TOPIC_UPDATED: 'TLS 日志主题 {{topicId}} 的 ttl 已漂移，正在按 si 默认值更新',
  NESTED_MOUNT_TARGET_RECREATED: '文件系统 {{fileSystemId}} 的 NAS 挂载点被带外删除，正在重建',
  NESTED_TOPIC_RECREATED: '日志主题 {{topicId}} 被带外删除，正在共享日志集下重建',
  NESTED_TOPIC_UPDATED: '日志主题 {{topicId}} 属性已漂移，正在按 si 默认值更新',
  NESTED_SG_RULES_REPAIRED:
    '安全组 {{securityGroupId}} 规则集已漂移；新增 {{added}} 条、撤销 {{removed}} 条',
  NESTED_INDEX_RECREATED: '日志库 {{logstoreName}} 的索引被带外删除，正在重建',
  PLAN_EVENT_TRIGGER_PROBE_FAILED:
    'API 网关 {{eventName}} 的实时触发器检查失败：{{error}}；本次计划跳过触发器漂移检测',
  RAM_ROLE_MISSING_RECREATE:
    'RAM 角色 {{roleName}} 在云端不存在；将以共享该角色的所有函数的并集权限重建',
  SLS_PROJECT_FOREIGN_OWNED: 'SLS 项目 {{projectName}} 已存在但不属于当前应用，拒绝采用',
  APIGW_LOG_CONFIG_STILL_REFERENCES_STORE:
    '区域级 PROVIDER 网关日志配置仍引用 {{slsLogStore}}，保留该日志库',
  APIGW_DOMAIN_BINDING_FAILED: '绑定自定义域名失败：{{error}}',
  APIGW_DOMAIN_UNBIND_FAILED: '解绑域名 {{domain}} 失败：{{error}}',
  APIGW_WWW_DOMAIN_UNBIND_FAILED: '解绑 www 域名 {{domain}} 失败：{{error}}',
  APIGW_GROUP_APIS_CREATED_DOMAIN_FAILED: 'API 网关分组和 API 创建成功，但域名绑定失败',
  APIGW_STATE_SAVED_RETRY: '状态已保存。您可以修复域名验证问题后重新部署',
  APIGW_DOMAIN_VERIFICATION_REQUIRED:
    '域名 {{domainName}} 需要所有权验证。请按照上面的说明添加 DNS 记录。',
  APIGW_DNS_RECORD_ADDED:
    'DNS 验证记录添加成功: 记录名={{record}}, 记录类型={{type}}, 记录值={{value}}',
  APIGW_DNS_PROPAGATION_WAITING: '等待 DNS 传播...',
  APIGW_DNS_PROPAGATION_CHECK: '检查 DNS 传播（第 {{attempt}}/{{max}} 次尝试，等待 1 分钟）...',
  APIGW_DNS_VERIFIED: 'DNS 记录验证成功，耗时 {{minutes}} 分钟',
  APIGW_DNS_CHECK_FAILED: 'DNS 检查第 {{attempt}} 次尝试失败: {{error}}',
  APIGW_DNS_PROPAGATION_TIMEOUT: 'DNS 记录已添加，但 10 分钟后无法验证传播。继续执行...',
  APIGW_DNS_VERIFICATION_FAILED: '为 {{domain}} 添加 DNS 验证记录失败: {{error}}',
  APIGW_DNS_CHECKING_STATUS: '检查 DNS 记录状态...',
  APIGW_DNS_RECORD_EXISTS_POLLING: 'DNS 验证记录已存在（创建于 {{minutes}} 分钟前），等待传播...',
  APIGW_DNS_RECORD_EXISTS_CHECKING: 'DNS 验证记录已存在（创建于 {{minutes}} 分钟前），检查状态...',
  APIGW_DNS_RECORD_ACTIVE: 'DNS 记录已激活并验证',
  APIGW_DNS_RECORD_MAY_NOT_PROPAGATED: 'DNS 记录存在但可能尚未完全传播',
  APIGW_DNS_ADDING_RECORD: '为域名添加 DNS 验证记录: {{domain}}',
  APIGW_DNS_RECORD_ALREADY_EXISTS: 'DNS 验证记录已存在于 {{domain}}',
  APIGW_BINDING_DOMAIN: '绑定自定义域名: {{domain}}',
  APIGW_DOMAIN_BOUND_SUCCESS: '成功绑定域名: {{domain}}',
  APIGW_DOMAIN_OWNERSHIP_FAILED: '域名所有权验证失败: {{domain}}',
  APIGW_ENSURING_CNAME: '确保域名 CNAME 记录存在: {{domain}}',
  APIGW_PUBLIC_DNS_CHECKING: '检查公共 DNS 解析: {{domain}}',
  APIGW_PUBLIC_DNS_CHECK_ATTEMPT: '公共 DNS 解析检查（第 {{attempt}}/{{max}} 次尝试）...',
  APIGW_PUBLIC_DNS_RESOLVED: '已确认公共 DNS 解析: {{domain}}',
  APIGW_PUBLIC_DNS_TIMEOUT: '无法验证 {{domain}} 的公共 DNS 解析。继续执行...',
  APIGW_TXT_FALLBACK: 'CNAME 验证不足以绑定 {{domain}}，添加 TXT 验证记录作为备选...',
  APIGW_TXT_ADDING_RECORD: '添加 TXT 验证记录: RR={{rr}}, 值={{value}}',
  APIGW_TXT_RECORD_ALREADY_EXISTS: 'TXT 验证记录已存在: {{rr}}',
  APIGW_TXT_ADD_FAILED: '添加 TXT 验证记录失败: {{error}}',
  APIGW_DOMAIN_BIND_RETRY: '重试域名绑定（第 {{attempt}}/{{max}} 次尝试，等待 DNS 传播）...',
  APIGW_DOMAIN_BIND_RETRY_FAILED: '域名绑定第 {{attempt}} 次重试失败: {{error}}',
  APIGW_DOMAIN_BOUND_AFTER_VERIFICATION: '验证后成功绑定域名: {{domain}}',
  APIGW_DOMAIN_BIND_TIMEOUT_RETRY: '域名绑定请求超时，正在重试（第 {{attempt}}/{{max}} 次尝试）...',
  APIGW_DOMAIN_BIND_TIMEOUT_RETRY_FAILED: '域名绑定超时重试第 {{attempt}} 次失败: {{error}}',
  APIGW_DOMAIN_BIND_TIMEOUT_ALL_FAILED: '域名绑定在 {{max}} 次超时重试后失败: {{error}}',
  APIGW_DOMAIN_BIND_ALREADY_BOUND: '域名 {{domain}} 已绑定（之前的请求可能已成功），继续配置证书',
  APIGW_VERIFICATION_HEADER: '需要域名所有权验证',
  APIGW_VERIFICATION_DOMAIN: '域名: {{domain}}',
  APIGW_VERIFICATION_INSTRUCTIONS: '要验证域名所有权，请添加以下 DNS 记录之一：',
  APIGW_VERIFICATION_OPTION1: '选项 1: CNAME 验证',
  APIGW_VERIFICATION_OPTION2: '选项 2: TXT 验证（推荐）',
  APIGW_VERIFICATION_RECORD_NAME: '  记录名: {{name}}',
  APIGW_VERIFICATION_RECORD_TYPE: '  记录类型: {{type}}',
  APIGW_VERIFICATION_RECORD_VALUE: '  记录值: {{value}}',
  APIGW_VERIFICATION_NEXT_STEPS: '添加 DNS 记录后：',
  APIGW_VERIFICATION_STEP1: '1. 等待 5-10 分钟让 DNS 传播',
  APIGW_VERIFICATION_STEP2: '2. 再次运行 deploy 命令',

  // Function resource messages
  FC3_DEPENDENT_RESOURCES_TRACKED: '依赖资源（SLS、RAM、安全组、NAS）已在状态中跟踪',
  FC3_CAN_RETRY_DEPLOYMENT: '您可以重试部署 - 系统将复用现有的依赖资源',

  // Bucket resource messages
  OSS_BUCKET_TRACKED_CAN_RETRY: '存储桶已在状态中跟踪，您可以重试部署以上传文件',
  OSS_DNS_CNAME_CREATED: '已创建 DNS CNAME 记录: {{domain}} -> {{cname}}',
  OSS_DNS_CNAME_EXISTS: 'DNS CNAME 记录已存在: {{domain}} -> {{cname}}',
  OSS_DNS_CNAME_DELETED: '已删除 DNS CNAME 记录: {{domain}}',
  OSS_DNS_CNAME_DELETE_FAILED: '删除 DNS CNAME 记录失败: {{domain}}: {{error}}',
  OSS_DNS_DOMAIN_NOT_MANAGED:
    '域名 {{domain}} 不在当前阿里云账号下管理。' + '请手动配置 CNAME: {{domain}} -> {{cname}}',
  OSS_DNS_MANUAL_CONFIG_REQUIRED: 'DNS 操作不可用。请手动配置 CNAME: {{domain}} -> {{cname}}',
  OSS_BUCKET_CNAME_NOT_SUPPORTED:
    '存储桶级 CNAME 绑定需要在阿里云控制台完成。' +
    'DNS CNAME 配置后，请在 OSS 控制台注册 {{domain}}: ' +
    'https://oss.console.aliyun.com/bucket/oss-{{region}}/{{bucket}}/domain/cname',
  OSS_BUCKET_CNAME_BOUND: '已绑定自定义域名到存储桶: {{domain}}',
  OSS_BUCKET_CNAME_EXISTS: '自定义域名已绑定到存储桶（经 ListCname 核实）: {{domain}}',
  OSS_BUCKET_CNAME_CONFLICT:
    '绑定自定义域名 {{domain}} 到存储桶 {{bucketName}} 失败: 该域名已绑定到其他存储桶或被用作图片处理域名（{{error}}）。' +
    '请先解除冲突的绑定后重试。',
  OSS_BUCKET_CNAME_UNBOUND: '已解绑存储桶自定义域名: {{domain}}',
  OSS_BUCKET_CNAME_BIND_FAILED: '绑定存储桶 CNAME 失败: {{error}}',
  OSS_BUCKET_CNAME_UNBIND_FAILED: '解绑存储桶 CNAME 失败: {{error}}',
  OSS_BUCKET_CNAME_NEED_VERIFY: '需要验证域名所有权。请在 DNS 控制台添加 TXT 记录后重试。',
  OSS_CNAME_TOKEN_CREATE_FAILED: '创建域名所有权验证 CnameToken 失败: {{domain}}',
  OSS_CNAME_CREATING_VERIFICATION_TOKEN: '正在为域名创建验证令牌: {{domain}}',
  OSS_CNAME_VERIFICATION_TOKEN_CREATED:
    '已为域名 {{domain}} 创建验证令牌。TXT 记录: {{txtRecord}}, 令牌: {{token}}',
  OSS_CNAME_TXT_RECORD_CREATED: '已创建域名所有权验证 TXT 记录: {{txtRecord}}',
  OSS_CNAME_TXT_RECORD_ALREADY_EXISTS: 'TXT 验证记录已存在: {{txtRecord}}',
  OSS_CNAME_TXT_RECORD_CREATE_FAILED: '创建 TXT 记录 {{txtRecord}} 失败: {{error}}。请手动添加。',
  OSS_CNAME_WAITING_FOR_VERIFICATION: '等待域名所有权验证生效: {{domain}}',
  OSS_CNAME_DNS_PROPAGATION_WAITING: '等待域名 TXT 记录 DNS 生效: {{domain}}',
  OSS_CNAME_DNS_PROPAGATION_CHECK:
    '正在检查 TXT 记录 DNS 生效状态（第 {{attempt}}/{{max}} 次，等待 1 分钟）...',
  OSS_CNAME_DNS_PROPAGATION_VERIFIED: '域名 TXT 记录 DNS 已生效: {{domain}}，耗时 {{minutes}} 分钟',
  OSS_CNAME_DNS_PROPAGATION_TIMEOUT:
    'TXT 记录 DNS 在 {{max}} 次尝试后仍未验证生效。继续尝试绑定...',
  OSS_CNAME_DNS_CHECK_FAILED: 'TXT 记录 DNS 生效检查失败: {{error}}',
  OSS_CNAME_VERIFICATION_RETRY_FAILED:
    '域名所有权验证中。请添加 TXT 记录: {{txtRecord}} 后重新部署。',
  OSS_CNAME_MANUAL_VERIFICATION_REQUIRED:
    '域名 {{domain}} 需要手动验证所有权。' +
    '请添加 TXT 记录: {{txtRecord}}，值为: {{token}}，然后重新部署。',
  OSS_VERIFICATION_HEADER: 'OSS 域名所有权验证',
  OSS_VERIFICATION_DOMAIN: '域名: {{domain}}',
  OSS_VERIFICATION_INSTRUCTIONS: '请添加以下 TXT DNS 记录以验证域名所有权:',
  OSS_VERIFICATION_RECORD_NAME: '  记录名称: {{name}}',
  OSS_VERIFICATION_RECORD_TYPE: '  记录类型: TXT',
  OSS_VERIFICATION_RECORD_VALUE: '  记录值: {{value}}',
  OSS_VERIFICATION_NEXT_STEPS: '添加 TXT 记录后:',
  OSS_VERIFICATION_STEP1: '1. 等待 5-10 分钟 DNS 生效',
  OSS_VERIFICATION_STEP2: '2. 重新运行部署命令',
  OSS_DNS_TXT_RECORD_DELETED: '已删除域名所有权验证 TXT 记录: {{domain}}',
  OSS_DNS_TXT_RECORD_DELETE_FAILED: '删除域名 TXT 记录失败: {{domain}}: {{error}}',
  OSS_BUCKET_CERT_BINDING: '正在为存储桶 {{bucketName}} 的自定义域名 {{domain}} 绑定 SSL 证书',
  OSS_BUCKET_CERT_BOUND: '已为自定义域名绑定 SSL 证书: {{domain}}',
  OSS_CORS_RULE_ADDED: '已为自定义域名添加 CORS 规则: {{domain}}',
  OSS_CORS_RULE_EXISTS: '自定义域名的 CORS 规则已存在: {{domain}}',
  OSS_CORS_RULE_ADD_FAILED: '为 {{domain}} 添加 CORS 规则失败: {{error}}',
  OSS_CORS_RULE_REMOVED: '已移除自定义域名的 CORS 规则: {{domain}}',
  OSS_CORS_RULE_REMOVE_FAILED: '移除 {{domain}} 的 CORS 规则失败: {{error}}',
  OSS_BUCKET_PUBLIC_ACCESS_BLOCK_DISABLED: '已为存储桶禁用公共访问阻止: {{bucketName}}',
  OSS_BUCKET_PUBLIC_ACCESS_BLOCK_DISABLE_FAILED:
    '禁用存储桶 {{bucketName}} 的公共访问阻止失败：{{error}}。您可能需要在阿里云 OSS 控制台手动禁用公共访问阻止。',
  OSS_BUCKET_EXTRANET_ENDPOINT_NOT_FOUND:
    '存储桶 {{bucketName}} 未找到外网访问端点。该存储桶可能未启用公共访问。',
  OSS_BUCKET_LOCATION_NOT_FOUND: '存储桶 {{bucketName}} 未找到地域信息',

  // Tencent COS DNS messages
  COS_DNS_CNAME_CREATED: '已创建 DNS CNAME 记录: {{domain}} -> {{cname}}',
  COS_DNS_CNAME_EXISTS: 'DNS CNAME 记录已存在: {{domain}} -> {{cname}}',
  COS_DNS_CNAME_DELETED: '已删除 DNS CNAME 记录: {{domain}}',
  COS_DNS_CNAME_DELETE_FAILED: '删除 DNS CNAME 记录失败: {{domain}}: {{error}}',
  COS_DNS_DOMAIN_NOT_MANAGED:
    '域名 {{domain}} 不在当前腾讯云账号下管理。' + '请手动配置 CNAME: {{domain}} -> {{cname}}',
  COS_DNS_MANUAL_CONFIG_REQUIRED: 'DNS 操作不可用。请手动配置 CNAME: {{domain}} -> {{cname}}',
  COS_BUCKET_DOMAIN_BOUND: '已绑定自定义域名到存储桶: {{domain}}',
  COS_BUCKET_DOMAIN_BIND_FAILED: '绑定存储桶域名失败: {{error}}',
  COS_BUCKET_DOMAIN_UNBOUND: '已解绑存储桶自定义域名: {{domain}}',
  COS_BUCKET_DOMAIN_UNBIND_FAILED: '解绑存储桶域名失败: {{error}}',
  COS_CORS_RULE_ADDED: '已为自定义域名添加 CORS 规则: {{domain}}',
  COS_CORS_RULE_EXISTS: '自定义域名的 CORS 规则已存在: {{domain}}',
  COS_CORS_RULE_ADD_FAILED: '为 {{domain}} 添加 CORS 规则失败: {{error}}',
  COS_CORS_RULE_REMOVED: '已移除自定义域名的 CORS 规则: {{domain}}',
  COS_CORS_RULE_REMOVE_FAILED: '移除 {{domain}} 的 CORS 规则失败: {{error}}',

  // Dependency graph messages
  DEPENDENCY_GRAPH_GENERATED: '依赖图已生成',
  EXECUTION_ORDER: '执行顺序',
  DOT_GRAPH_OUTPUT: 'DOT 图形输出',
  CYCLE_DETECTED: '检测到循环依赖',

  // Generic executor messages
  CREATING_RESOURCE: '正在创建 {{resourceType}}: {{name}}',
  RESOURCE_CREATED: '成功创建 {{resourceType}}: {{name}}',
  UPDATING_RESOURCE: '正在更新 {{resourceType}}: {{name}}',
  RESOURCE_UPDATED: '成功更新 {{resourceType}}: {{name}}',
  DELETING_RESOURCE: '正在删除 {{resourceType}}: {{name}}',
  RESOURCE_DELETED: '成功删除 {{resourceType}}: {{name}}',
  NO_CHANGESForResource: '{{logicalId}} 无变更',
  RESOURCE_DRIFTED: '资源已漂移',
  EVENT_LEGACY_QUEUE_PRESERVED:
    '发现 {{count}} 个未记录 Console 来源的 v2 前事件队列文件，已保留待显式恢复',
  EVENT_REPLAY_ORIGIN_MISMATCH: '跳过重放 {{file}}：它写自另一个 Console 来源',
  EVENT_BATCH_REJECTED:
    '服务端永久拒绝了部署 {{deploymentId}} 的 {{count}} 条队列事件（{{error}}），已保留在本地供排查',
  STATE_NOT_FOUND_SKIPPING: '未找到 {{logicalId}} 的状态，跳过删除',
  UNKNOWN_ACTION_FOR_RESOURCE: '{{logicalId}} 的未知操作: {{action}}',
  RESOURCE_NOT_FOUND_PROVIDER: '提供商中未找到 {{resourceType}} {{name}}，跳过删除',

  // FC3 Resource bootstrap messages
  CREATING_BOOTSTRAP_BUCKET: '正在创建引导 OSS 存储桶: {{bucketName}}',
  UPLOADED_CODE_TO_OSS: '代码已上传至 oss://{{bucketName}}/{{objectName}}',
  CREATING_SLS_PROJECT: '正在创建 SLS 项目: {{projectName}}',
  CREATING_SLS_LOGSTORE: '正在创建 SLS 日志库: {{logstoreName}}',
  CREATING_SLS_INDEX: '正在为 SLS 日志库创建索引: {{logstoreName}}',
  CREATING_RAM_ROLE: '正在创建 RAM 角色: {{roleName}}',
  CREATING_SECURITY_GROUP: '正在创建安全组: {{sgName}}',
  SECURITY_GROUP_NOT_FOUND: '在 VPC "{{vpcId}}" 中未找到安全组 "{{sgName}}"',
  CREATING_NAS_ACCESS_GROUP: '正在创建 NAS 权限组: {{accessGroupName}}',
  CREATING_NAS_ACCESS_RULE: '正在为 NAS 权限组创建访问规则: {{accessGroupName}}',
  CREATING_NAS_FILE_SYSTEM: '正在为 {{name}} 创建 NAS 文件系统',
  CREATING_NAS_MOUNT_TARGET: '正在为 NAS 文件系统创建挂载点: {{fileSystemId}}',
  DELETING_NAS_MOUNT_TARGET: '正在删除 NAS 挂载点: {{id}}',
  DELETING_NAS_FILE_SYSTEM: '正在删除 NAS 文件系统: {{id}}',
  DELETING_NAS_ACCESS_GROUP: '正在删除 NAS 权限组: {{id}}',
  DELETING_SECURITY_GROUP: '正在删除安全组: {{id}}',
  DELETING_RAM_ROLE: '正在删除 RAM 角色: {{id}}',
  DELETING_SLS_INDEX: '正在删除 SLS 索引: {{id}}',
  DELETING_SLS_LOGSTORE: '正在删除 SLS 日志库: {{id}}',
  UNKNOWN_RESOURCE_TYPE: '未知资源类型: {{type}}',
  FAILED_TO_DELETE_RESOURCE: '删除资源 {{type}}:{{id}} 失败: {{error}}',

  // OSS Resource messages
  BINDING_CUSTOM_DOMAIN_TO_BUCKET: '正在绑定自定义域名 {{domain}} 到存储桶 {{bucketName}}',

  // API Gateway Resource messages
  COULD_NOT_FIND_GROUP_CREATING: '未找到现有分组，正在创建新分组: {{error}}',
  DELETING_DNS_RECORD: '正在删除 DNS 记录: {{recordId}}',
  DNS_RECORD_DELETED: '成功删除 DNS 记录: {{recordId}}',
  FAILED_TO_DELETE_DNS_RECORD: '删除 DNS 记录 {{recordId}} 失败: {{error}}',

  // API Gateway Types messages
  CANNOT_RESOLVE_FUNCTION_REF: '无法解析函数引用 {{backendRef}}: 上下文中无 IAC',
  FUNCTION_REF_NOT_RESOLVED: '无法从 IAC 解析函数引用 {{backendRef}}',
  RESOLVED_FUNCTION_REF: '已将函数引用 {{backendRef}} 解析为函数名: {{functionName}}',

  // Pre-deploy semantic validation (issue #222)
  PARSE_BACKEND_BUCKET_STORE_FIELDS_REQUIRED:
    '后端类型 BUCKET_STORE 需要同时提供 "bucket" 和 "key" 字段',
  SEMANTIC_DUPLICATE_TRIGGER:
    '事件 "{{eventKey}}" 中存在重复触发器: {{method}} {{path}} 定义了不止一次',
  SEMANTIC_CONTAINER_CODE_CONFLICT: '函数 "{{fnKey}}" 不能同时定义 "container" 与 "code"——两者互斥',
  SEMANTIC_FUNCTION_SOURCE_REQUIRED: '函数 "{{fnKey}}" 必须定义 "code" 或 "container" 之一',
  SEMANTIC_DUPLICATE_GENERATED_API_NAME:
    '生成的 API Gateway apiName "{{apiName}}" 在 "{{firstPath}}" 与 "{{secondPath}}" 之间发生冲突；请缩短事件名称或区分触发器的 method/path',
  SEMANTIC_DUPLICATE_ROUTE_NAME:
    '生成的 API Gateway route name "{{routeName}}" 在 "{{firstPath}}" 与 "{{secondPath}}" 之间发生冲突；请缩短事件名称或区分触发器的 method/path',
  SEMANTIC_UNRESOLVED_FUNCTION_BACKEND:
    '事件 "{{eventKey}}" 的触发器后端 "{{reference}}" 未匹配到配置中的任何函数定义',
  SEMANTIC_BACKEND_BARE_KEY:
    '事件 "{{eventKey}}" 的触发器后端 "{{backend}}" 匹配的是函数 key "{{key}}"，但裸值必须是已部署函数名。模板函数请使用引用形式 "${functions.{{key}}}"',
  SEMANTIC_BACKEND_BARE_NAME:
    '事件 "{{eventKey}}" 的触发器后端 "{{backend}}" 按名称解析为模板函数 "{{key}}"，建议使用引用形式 "${functions.{{key}}}"',
  EXTERNAL_FUNCTION_NOT_FOUND_VOLCENGINE:
    '后端 "{{backendRef}}" 未在本模板中定义，且提供商中不存在同名已部署 veFaaS 函数。外部后端必须位于同一账号和区域',
  EXTERNAL_FUNCTION_BACKEND: '后端 "{{backendRef}}" 未在当前模板中定义，将按外部已部署函数名处理',

  // Show command messages
  LOADING_STATE_FOR: '正在加载应用 {{app}}、服务 {{service}}、阶段 {{stage}} 的状态...',
  NO_RESOURCES_FOUND: '状态中未找到资源。',
  STATE_LOCATION: '状态位置: {{location}}',
  BACKEND_REMOTE: '后端: 远程',
  DEPLOYED_RESOURCES: '已部署资源',
  SUMMARY: '摘要',
  PROVIDER_LABEL: '提供商',
  APP_LABEL: '应用',
  SERVICE_LABEL: '服务',
  STAGE_LABEL: '阶段',
  RESOURCES_LABEL: '资源',
  LAST_UPDATED_LABEL: '最后更新',
  LOCK_STATUS_LOCKED: '锁状态: 被 {{user}} 锁定',
  LOCK_STATUS_UNLOCKED: '锁状态: 未锁定',
  TO_DEPLOY_RESOURCES: '要部署资源，请运行: si deploy',
  REMOTE_BACKEND_FALLBACK: '已配置远程后端但凭证不可用。回退到本地状态。',
  FAILED_TO_LOAD_REMOTE_STATE: '从远程后端加载状态失败，回退到本地状态: {{error}}',

  // Show command category labels
  FUNCTIONS_LABEL: '函数',
  API_GATEWAY_LABEL: 'API 网关',
  STORAGE_LABEL: '存储',
  DATABASES_LABEL: '数据库',
  DNS_RECORDS_LABEL: 'DNS 记录',
  OTHER_RESOURCES_LABEL: '其他资源',

  // Show command resource output labels
  RUNTIME_LABEL: '运行时',
  HANDLER_LABEL: '处理器',
  MEMORY_TIMEOUT_LABEL: '内存: {{memory}}MB, 超时: {{timeout}}s',
  INTERNET_ACCESS_LABEL: '公网访问: {{value}}',
  API_GROUP_LABEL: 'API 分组',
  SUB_DOMAIN_LABEL: '子域名',
  BASE_PATH_LABEL: '基础路径',
  API_LABEL: 'API',
  GROUP_ID_LABEL: '分组 ID',
  BUCKET_LABEL: '存储桶',
  REGION_LABEL: '区域',
  ENDPOINT_LABEL: '端点',
  CUSTOM_DOMAIN_LABEL: '自定义域名',
  CNAME_TARGET_LABEL: 'CNAME 目标',
  ENGINE_LABEL: '引擎',
  STATUS_LABEL: '状态',
  CNAME_LABEL: 'CNAME',

  // Time ago format
  TIME_DAYS_AGO: '{{count}} 天前',
  TIME_HOURS_AGO: '{{count}} 小时前',
  TIME_MINUTES_AGO: '{{count}} 分钟前',
  TIME_JUST_NOW: '刚刚',

  // Deployer/Destroyer execution plan
  EXECUTION_PLAN_ITEM: '  - {{action}}: {{logicalId}} ({{resourceType}})',
  EXECUTION_ORDER_ITEM: '    {{index}}. {{logicalId}} ({{resourceType}}) - {{action}}',

  // Tablestore operations
  TABLE_IS_READY: '表 {{tableName}} 已就绪',
  FAILED_TO_CREATE_TABLE: '创建表 {{tableName}} 失败: {{error}}',
  TABLE_CREATED_SUCCESS: '成功创建表 {{tableName}}',
  FAILED_TO_DESCRIBE_TABLE: '描述表 {{tableName}} 失败: {{error}}',
  FAILED_TO_UPDATE_TABLE: '更新表 {{tableName}} 失败: {{error}}',
  TABLE_UPDATED_SUCCESS: '成功更新表 {{tableName}}',
  TABLE_ALREADY_DELETED: '表 {{tableName}} 已删除或不存在',
  FAILED_TO_DELETE_TABLE: '删除表 {{tableName}} 失败: {{error}}',
  TABLE_DELETED_SUCCESS: '成功删除表 {{tableName}}',

  // ECS operations
  SKIPPING_INVALID_INGRESS_RULE: '跳过无效的入站规则: {{rule}}。{{error}}',
  INGRESS_RULE_EXISTS_SKIPPING: '入站规则已存在，跳过: {{rule}}',
  FAILED_TO_ADD_INGRESS_RULE: '添加入站规则失败: {{rule}}。{{error}}',
  SKIPPING_INVALID_EGRESS_RULE: '跳过无效的出站规则: {{rule}}。{{error}}',
  EGRESS_RULE_EXISTS_SKIPPING: '出站规则已存在，跳过: {{rule}}',
  FAILED_TO_ADD_EGRESS_RULE: '添加出站规则失败: {{rule}}。{{error}}',

  // DNS error
  DNS_ERROR: 'DNS 错误: {{error}}',

  // RAM operations
  RAM_ROLE_ALREADY_EXISTS:
    'RAM 角色 "{{roleName}}" 在云端已存在（检测到状态漂移）。' + '正在更新信任策略并复用现有角色。',
  RAM_ROLE_NOT_FOUND_IN_CLOUD:
    '云提供商中不存在 RAM 角色 "{{roleName}}"。' +
    '该角色可能已被手动删除。' +
    '修复方法：从状态中移除该角色并重新部署。',
  RAM_ROLE_DRIFT_RECOVERY_FAILED:
    'RAM 角色 "{{roleName}}" 状态漂移恢复失败：{{error}}。' +
    '角色在云端存在但恢复操作失败。' +
    '修复方法：在云控制台手动确认角色状态，从状态中移除该角色并重新部署。',
  RAM_POLICY_VERSION_PRUNE_FAILED:
    '策略 "{{policyName}}" 旧版本清理失败：{{error}}。' + '下次更新时策略版本数可能超出上限。',

  // 证书消息
  CERT_INVALID_CONFIGURATION:
    '证书 "{{name}}" 必须具有 (certificate_body + private_key) 或 certificate_id，但不能同时存在',
  CERT_FILE_NOT_FOUND: '未找到证书文件: {{filePath}}',
  CERT_READING_FILE: '正在读取证书文件: {{filePath}}',
  CERT_PARSING_CERTIFICATES: '正在解析证书配置',
  CERT_RESOLVING_REFERENCE: '正在解析域名 "{{domain}}" 的证书引用 "{{reference}}"',
  CERT_REFERENCE_NOT_FOUND: '无法解析证书引用 "{{reference}}"。',
  CERT_USING_SUBSCRIPTION_ID:
    '证书 "{{provided}}" 看起来是订阅实例ID。请使用数字格式的证书ID（如 "24019487"）。可在阿里云 CAS 控制台 → 证书详情 中找到。',
  CERT_RESOLVED_UPLOAD: '证书 "{{name}}" 解析为上传模式（提供了 PEM 文件）',
  CERT_RESOLVED_REFERENCE: '证书 "{{name}}" 解析为引用模式（certificate_id: {{certId}}）',
  CERT_READING_PEM_FILES: '正在读取证书 "{{name}}" 的 PEM 文件',

  CERT_INLINE_PEM_WARNING:
    '安全警告：certificate_private_key 似乎包含内联 PEM 内容。建议使用文件路径（例如 ./certs/server.key）以提高安全性。',

  // CAS（证书授权服务）消息
  CAS_UPLOADING_CERT: '正在上传证书 "{{name}}" 到 CAS',
  CAS_CERT_UPLOADED: '证书 "{{name}}" 已上传到 CAS（certId: {{certId}}）',
  CAS_UPLOAD_NO_CERT_ID: 'CAS 上传成功但未返回证书 "{{name}}" 的 ID',
  CAS_FETCHING_CERT: '正在从 CAS 获取证书详情（certId: {{certId}}）',
  CAS_CERT_NOT_FOUND: '在 CAS 中未找到证书（certId: {{certId}}）',
  CAS_CERT_FETCH_FAILED: '从 CAS 获取证书失败（certId: {{certId}}）：{{error}}',
  CAS_DELETING_CERT: '正在从 CAS 删除证书（certId: {{certId}}）',
  CAS_CERT_DELETED: '已从 CAS 删除证书（certId: {{certId}}）',

  // 腾讯云 SSL 证书消息
  SSL_UPLOADING_CERT: '正在上传证书到腾讯云 SSL（别名: {{alias}}）',
  SSL_CERT_UPLOADED: '证书已上传到腾讯云 SSL（别名: {{alias}}, 证书ID: {{certificateId}}）',
  SSL_UPLOAD_NO_CERT_ID: 'SSL 上传成功但未返回证书 "{{alias}}" 的 ID',
  SSL_DELETING_CERT: '正在从腾讯云 SSL 删除证书（证书ID: {{certificateId}}）',
  SSL_CERT_DELETED: '已从腾讯云 SSL 删除证书（证书ID: {{certificateId}}）',
  SSL_CERT_NOT_FOUND: '在腾讯云 SSL 中未找到证书（证书ID: {{certificateId}}）',
  SSL_DELETE_FAILED: '从腾讯云 SSL 删除证书失败（证书ID: {{certificateId}}）',
  SSL_DEPLOYING_CERT:
    '正在部署证书到 {{resourceType}}（证书ID: {{certificateId}}, 实例: {{instances}}）',
  SSL_CERT_DEPLOY_SUBMITTED:
    '证书部署任务已提交到 {{resourceType}}（证书ID: {{certificateId}}, 部署记录ID: {{deployRecordId}}）',
  SSL_CERT_DEPLOY_EXISTING_TASK:
    '证书部署任务已在 {{resourceType}} 上运行中（证书ID: {{certificateId}}）',
  SSL_CERT_DEPLOYED:
    '证书已部署到 {{resourceType}}（证书ID: {{certificateId}}, 部署记录ID: {{deployRecordId}}）',
  SSL_CERT_DEPLOY_FAILED:
    '部署证书到 {{resourceType}} 失败（证书ID: {{certificateId}}）：{{error}}',
  SSL_CERT_DEPLOY_COMPLETED: '证书部署任务 {{deployRecordId}}（{{resourceType}}）已成功完成',
  SSL_CERT_DEPLOY_FAILED_RESULT:
    '证书部署任务 {{deployRecordId}}（{{resourceType}}）失败：{{error}}',
  SSL_CERT_DEPLOY_POLL_TIMEOUT:
    '证书部署任务 {{deployRecordId}}（{{resourceType}}）在 {{timeoutSeconds}}s 内未完成——请到腾讯云 SSL 控制台确认其最终状态',
  SSL_DEPLOY_RECORD_ID_MISSING:
    '{{resourceType}} 的证书部署响应未携带部署记录 ID——跳过部署状态轮询',
  SSL_DEPLOY_POLL_ERROR: '部署状态查询失败：{{error}}',
  COS_BUCKET_CERT_DEPLOYING:
    '正在为 COS 存储桶域名部署 SSL 证书: {{domain}}（存储桶: {{bucketName}}）',
  COS_BUCKET_CERT_DEPLOYED: 'SSL 证书已部署到 COS 存储桶域名: {{domain}}',
  // 协议消息
  PROTOCOL_INFERRED_REDIRECT: '协议 "{{protocol}}" 推断 HTTP 到 HTTPS 重定向：{{redirect}}',

  // 重试工具消息
  RETRY_ATTEMPT: '正在重试 {{operation}}（第 {{attempt}}/{{max}} 次）...',
  RETRY_ATTEMPT_FAILED: '{{operation}} 第 {{attempt}}/{{max}} 次尝试失败：{{error}}。正在重试...',
  RETRY_ALL_ATTEMPTS_FAILED: '{{operation}} 在 {{max}} 次尝试后失败：{{error}}',
  RETRY_UNEXPECTED_FAILURE: '{{operation}} 意外失败',

  // 流量限制消息
  RATE_LIMIT_CREATING: '正在创建流量控制策略：{{policyName}}',
  RATE_LIMIT_CREATED: '流量控制策略已创建：{{policyName}}（ID: {{policyId}}）',
  RATE_LIMIT_UPDATING: '正在更新流量控制策略：{{policyName}}',
  RATE_LIMIT_UPDATED: '流量控制策略已更新：{{policyName}}',
  RATE_LIMIT_DELETING: '正在删除流量控制策略：{{policyId}}',
  RATE_LIMIT_DELETED: '流量控制策略已删除：{{policyId}}',
  RATE_LIMIT_BINDING: '正在将流量控制 {{policyId}} 绑定到分组 {{groupId}} 的 API',
  RATE_LIMIT_BOUND: '流量控制 {{policyId}} 已绑定到 {{apiCount}} 个 API',
  RATE_LIMIT_UNBINDING: '正在解除分组 {{groupId}} 中 API 的流量控制绑定',
  RATE_LIMIT_UNBOUND: '已解除分组 {{groupId}} 中 API 的流量控制绑定',
  RATE_LIMIT_NOT_FOUND: '未找到流量控制策略：{{policyId}}',
  RATE_LIMIT_CREATE_FAILED: '创建流量控制策略失败：{{error}}',
  RATE_LIMIT_UPDATE_FAILED: '更新流量控制策略失败：{{error}}',
  RATE_LIMIT_DELETE_FAILED: '删除流量控制策略失败：{{error}}',
  RATE_LIMIT_BIND_FAILED: '绑定流量控制到 API 失败：{{error}}',
  RATE_LIMIT_UNBIND_FAILED: '解除流量控制绑定失败：{{error}}',
  RATE_LIMIT_CONFIG_INVALID: '无效的 rate_limit 配置：必须指定 qps 或 scopes',
  RATE_LIMIT_SCOPE_INVALID: '流量限制范围 "{{scope}}" 不被提供商 "{{provider}}" 支持',
  RATE_LIMIT_LIMITBY_REQUIRES_NAME: '流量限制 limit_by 类型 "{{type}}" 需要指定 "name" 参数',
  RATE_LIMIT_SKIPPED_WARNING: '流量控制创建失败但 API 部署成功。您可以重新运行 deploy 重试。',

  // Volcengine provider messages
  PROVIDER_VOLCENGINE: '火山引擎',
  VOLCENGINE_DEPLOYING_STACK: '正在部署资源栈到火山引擎...',
  VOLCENGINE_CREATING_FUNCTION: '正在创建火山引擎函数 {{functionName}}',
  VOLCENGINE_UPDATING_FUNCTION: '正在更新火山引擎函数 {{functionName}}',
  VOLCENGINE_DELETING_FUNCTION: '正在删除火山引擎函数 {{functionName}}',
  VOLCENGINE_FUNCTION_NOT_FOUND: '火山引擎函数 {{functionName}} 未找到',
  VOLCENGINE_FUNCTION_READY: '火山引擎函数 {{functionName}} 已就绪',
  VOLCENGINE_CREATING_BUCKET: '正在创建火山引擎 TOS 存储桶 {{bucketName}}',
  VOLCENGINE_DELETING_BUCKET: '正在删除火山引擎 TOS 存储桶 {{bucketName}}',
  VOLCENGINE_BUCKET_NOT_FOUND: '火山引擎 TOS 存储桶 {{bucketName}} 未找到',
  VOLCENGINE_CREATING_ROLE: '正在创建火山引擎 IAM 角色 {{roleName}}',
  VOLCENGINE_DELETING_ROLE: '正在删除火山引擎 IAM 角色 {{roleName}}',
  VOLCENGINE_ROLE_NOT_FOUND: '火山引擎 IAM 角色 {{roleName}} 未找到',
  VOLCENGINE_CREATING_APIGW: '正在创建火山引擎 API 网关 {{gatewayName}}',
  VOLCENGINE_DELETING_APIGW: '正在删除火山引擎 API 网关 {{gatewayName}}',
  VOLCENGINE_APIGW_NOT_FOUND: '火山引擎 API 网关 {{gatewayName}} 未找到',
  VOLCENGINE_APIGW_WAITING_RUNNING:
    '等待 API 网关 {{gatewayName}} 运行中（当前状态：{{status}}，第 {{attempt}}/{{maxAttempts}} 次尝试）',

  // Additional Volcengine-specific messages
  RESOURCE_STATE_NOT_FOUND: '未找到逻辑 ID 为 {{logicalId}} 的资源状态',
  RESOURCE_INSTANCE_NOT_FOUND: '未找到逻辑 ID 为 {{logicalId}} 的资源实例',
  UPDATING_RESOURCE_WITH_NO_CHANGES: '未检测到 {{resourceType}}: {{name}} 的变更',

  // Code deployment messages
  CODE_PACKAGE_TOO_LARGE:
    '代码包大小 ({{size}} MB) 超过最大限制。ZIP 最大：{{maxZip}} MB, TOS 最大：{{maxTos}} MB',
  CODE_PACKAGE_EXCEEDS_ZIP_LIMIT:
    '代码包 ({{size}} MB) 超过 ZIP 限制 ({{limit}} MB)，使用 TOS 上传策略',
  CODE_PACKAGE_EMPTY: '代码包为空',
  CODE_PACKAGE_MAY_MISS_HANDLER: '代码包可能不包含处理函数文件',
  CODE_PACKAGE_INVALID_ZIP: '无效的 ZIP 包：{{error}}',
  DEPLOYING_FUNCTION_WITH_ZIP: '正在部署函数 {{functionName}}，使用 ZIP 包 ({{size}} MB)',
  DEPLOYING_FUNCTION_WITH_TOS:
    '正在部署函数 {{functionName}}，使用 TOS ({{size}} MB) 到 {{bucket}}/{{key}}',
  UPLOADING_CODE_TO_TOS: '正在上传代码到 TOS: {{bucket}}/{{key}}',
  CODE_UPLOADED_TO_TOS: '代码已上传到 TOS: {{bucket}}/{{key}} ({{size}} MB)',
  FUNCTION_CREATED: '函数 {{functionName}} 创建成功',
  FUNCTION_CONFIGURATION_UPDATED: '函数 {{functionName}} 配置已更新',
  UPDATING_FUNCTION_CODE_WITH_ZIP: '正在更新函数 {{functionName}} 代码，使用 ZIP 包 ({{size}} MB)',
  UPDATING_FUNCTION_CODE_WITH_TOS:
    '正在更新函数 {{functionName}} 代码，使用 TOS ({{size}} MB) 到 {{bucket}}/{{key}}',
  FUNCTION_CODE_UPDATED: '函数 {{functionName}} 代码已更新',
  FUNCTION_DELETED: '函数 {{functionName}} 已删除',
  FUNCTION_RELEASED: '函数 {{functionId}} 已发布',
  WAITING_FOR_FUNCTION_RELEASE:
    '等待函数 {{functionId}} 发布完成 (status: {{status}}, attempt {{attempt}}/{{maxAttempts}})...',
  FUNCTION_ALREADY_GONE: '函数 {{functionName}} 已不存在',

  // TOS Object Storage messages
  TOS_BUCKET_CREATED: 'TOS 存储桶 {{bucketName}} 创建成功',
  TOS_BUCKET_DELETED: 'TOS 存储桶 {{bucketName}} 删除成功',
  TOS_BUCKET_ACL_UPDATED: 'TOS 存储桶 {{bucketName}} ACL 已更新为 {{acl}}',
  TOS_BUCKET_WEBSITE_CONFIGURED: 'TOS 存储桶 {{bucketName}} 静态网站已配置',
  TOS_BUCKET_WEBSITE_UPDATED: 'TOS 存储桶 {{bucketName}} 静态网站配置已更新',
  TOS_BUCKET_NOT_FOUND: 'TOS 存储桶 {{bucketName}} 未找到',
  TOS_BUCKET_TRACKED_CAN_RETRY: '存储桶已在状态中跟踪，您可以重试部署以上传文件',
  TOS_BUCKET_FILE_UPLOAD_FAILED_STATE_SAVED:
    '上传文件到存储桶失败，但存储桶已创建并保存到状态：{{error}}',
  TOS_OBJECT_UPLOADED: '已上传对象 {{key}} 到存储桶 {{bucket}}',
  TOS_FILES_UPLOADED: '已从 {{path}} 上传文件到存储桶 {{bucket}}',
  VOLCENGINE_TOS_CLIENT_NOT_INITIALIZED: 'TOS 客户端未初始化。请检查您的凭证。',
  VOLCENGINE_CDN_CLIENT_NOT_INITIALIZED: 'CDN 客户端未初始化。请检查您的凭证。',
  VOLCENGINE_DNS_CLIENT_NOT_INITIALIZED: 'DNS 客户端未初始化。请检查您的凭证。',
  VOLCENGINE_BUCKET_DELETE_FAILED: '删除存储桶 {{bucketName}} 失败：{{error}}',
  VOLCENGINE_FUNCTION_DELETE_FAILED: '删除函数 {{functionName}} 失败：{{error}}',
  VOLCENGINE_APIGW_CLIENT_NOT_INITIALIZED: 'API 网关客户端未初始化。请检查您的凭证。',
  VOLCENGINE_APIGW_DELETE_FAILED: '删除 API 网关 {{logicalId}} 失败：{{error}}',

  // Volcengine IAM messages
  IAM_ROLE_CREATED: 'IAM 角色 {{roleName}} 创建成功',
  IAM_ROLE_DELETED: 'IAM 角色 {{roleName}} 删除成功',
  IAM_ROLE_ALREADY_EXISTS:
    'IAM 角色 "{{roleName}}" 在云端已存在（检测到状态漂移）。' + '正在更新信任策略并复用现有角色。',
  IAM_ROLE_NOT_FOUND_IN_CLOUD:
    '云提供商中不存在 IAM 角色 "{{roleName}}"。' +
    '该角色可能已被手动删除。' +
    '修复方法：从状态中移除该角色并重新部署。',
  IAM_ROLE_DRIFT_RECOVERY_FAILED:
    'IAM 角色 "{{roleName}}" 状态漂移恢复失败：{{error}}。' +
    '角色在云端存在但恢复操作失败。' +
    '修复方法：在云控制台手动确认角色状态，从状态中移除该角色并重新部署。',
  IAM_ROLE_TRUST_POLICY_UPDATED: 'IAM 角色 {{roleName}} 信任策略已更新',
  IAM_ROLE_POLICY_UPDATED: 'IAM 角色 {{roleName}} 执行策略已更新',
  IAM_POLICY_ALREADY_EXISTS: 'IAM 策略 {{policyName}} 已存在，复用现有策略',
  IAM_POLICY_ALREADY_ATTACHED: 'IAM 策略 {{policyName}} 已附加到角色 {{roleName}}',
  IAM_POLICY_ATTACHED: 'IAM 策略 {{policyName}} 已附加到角色 {{roleName}}',
  IAM_POLICY_DETACHED: 'IAM 策略 {{policyName}} 已从角色 {{roleName}} 分离',
  IAM_ROLE_INSTANCE_NOT_FOUND: 'IAM 角色实例在状态中未找到：{{roleName}}',
  IAM_ROLE_TRN_MISSING:
    'IAM 角色 TRN 缺失且无法获取 accountId 来构造 {{roleName}} 的 TRN。' +
    '请确保 IAM 角色创建成功且 accountId 已配置。',
  CREATING_IAM_ROLE: '正在创建 IAM 角色：{{roleName}}',
  DELETING_IAM_ROLE: '正在删除 IAM 角色：{{id}}',
  IAM_POLICY_DETACH_FAILED: '从角色 {{roleName}} 解除 IAM 策略 {{policyName}} 失败：{{error}}',

  // Tencent CAM role messages
  ATTACHING_MANAGED_POLICY: '正在为角色 {{roleName}} 附加托管策略 {{policyArn}}',
  DETACHING_MANAGED_POLICY: '正在从角色 {{roleName}} 解除托管策略 {{policyArn}}',
  MANAGED_POLICY_ATTACHED: '托管策略 {{policyArn}} 已附加到角色 {{roleName}}',
  MANAGED_POLICY_DETACHED: '托管策略 {{policyArn}} 已从角色 {{roleName}} 解除',
  USING_EXISTING_ROLE: '为函数使用已有角色 {{roleArn}}',
  TENCENT_CAM_ROLE_CREATED: '腾讯云 CAM 角色 {{roleName}} 创建成功',
  TENCENT_CAM_ROLE_DELETED: '腾讯云 CAM 角色 {{roleName}} 删除成功',
  TENCENT_CAM_ROLE_NOT_FOUND: '腾讯云 CAM 角色 {{roleName}} 在云服务商中未找到',
  TENCENT_CAM_ROLE_ALREADY_EXISTS: '腾讯云 CAM 角色 {{roleName}} 已存在',
  TENCENT_UIN_FETCH_FAILED: '获取腾讯云 UIN 失败，函数调用权限将回退为资源通配: {{error}}',
  TENCENT_CAM_ROLE_DRIFT_RECOVERY_FAILED:
    '腾讯云 CAM 角色 {{roleName}} 状态漂移恢复失败：{{error}}',
  TENCENT_CAM_POLICY_ALREADY_ATTACHED: 'CAM 角色 {{roleName}} 已附加该策略',
  TENCENT_CAM_POLICY_ALREADY_EXISTS: '腾讯云 CAM 策略已存在',

  // Volcengine TLS (Log Service) messages
  TLS_PROJECT_CREATED: 'TLS 项目 {{projectName}} 创建成功',
  TLS_PROJECT_DELETED: 'TLS 项目 {{projectName}} 删除成功',
  TLS_PROJECT_NOT_FOUND: 'TLS 项目 {{projectName}} 未找到',
  TLS_PROJECT_ALREADY_EXISTS: 'TLS 项目 {{projectName}} 已存在，复用现有项目',
  TLS_PROJECT_TIMEOUT: '等待 TLS 项目 {{projectName}} 就绪超时',
  TLS_TOPIC_CREATED: 'TLS 主题 {{topicName}} 创建成功',
  TLS_TOPIC_DELETED: 'TLS 主题 {{topicName}} 删除成功',
  TLS_TOPIC_NOT_FOUND: 'TLS 主题 {{topicName}} 未找到',
  TLS_TAG_TARGET_NOT_FOUND: '应用标签时未找到 TLS {{resourceType}}，已跳过',
  VOLCENGINE_ROLE_NOT_FOUND_FOR_TAG: '应用标签时未找到 IAM 角色 {{roleName}}，已跳过',
  SHARED_TLS_PROJECT_IN_USE: '仍有 {{count}} 个主题引用共享 TLS 项目 {{projectName}}，予以保留',
  SHARED_TLS_PROJECT_DELETED: '已删除未使用的共享 TLS 项目 {{projectName}}',
  TLS_SHARED_PROJECT_NOT_OWNED:
    '共享 TLS 项目 {{projectName}} 已存在但不属于当前应用（缺少或持有非本应用的所有权标签），拒绝采用或删除',
  TLS_TOPIC_FOREIGN_OWNED: 'TLS 主题 {{topicName}} 已存在但属于其他栈，拒绝采用',
  TLS_TOPIC_ALREADY_EXISTS: 'TLS 主题 {{topicName}} 已存在，复用现有主题',
  TLS_TOPIC_TIMEOUT: '等待 TLS 主题 {{topicName}} 就绪超时',
  TLS_INDEX_CREATED: 'TLS 主题 {{topicName}} 索引创建成功',
  TLS_INDEX_DELETED: 'TLS 主题 {{topicName}} 索引删除成功',
  TLS_INDEX_ALREADY_EXISTS: 'TLS 主题 {{topicName}} 索引已存在，跳过创建',
  TLS_PROJECT_FAILED: 'TLS 项目 {{projectName}} 创建失败',
  TLS_TOPIC_FAILED: 'TLS 主题 {{topicName}} 创建失败',
  CREATING_TLS_PROJECT: '正在创建 TLS 项目：{{projectName}}',
  CREATING_TLS_TOPIC: '正在创建 TLS 主题：{{topicName}}',
  CREATING_TLS_INDEX: '正在为 TLS 主题创建索引：{{topicName}}',
  DELETING_TLS_PROJECT: '正在删除 TLS 项目：{{id}}',
  DELETING_TLS_TOPIC: '正在删除 TLS 主题：{{id}}',
  DELETING_TLS_INDEX: '正在删除 TLS 索引：{{id}}',
  WAITING_FOR_TLS_RESOURCES: '等待 TLS 资源就绪：{{projectName}}/{{topicName}}',

  // Tencent CLS（云日志服务）消息
  SHARED_CLS_LOGSET_IN_USE: '仍有 {{count}} 个主题引用共享 CLS 日志集 {{logsetName}}，予以保留',
  SHARED_CLS_LOGSET_DELETED: '已删除未使用的共享 CLS 日志集 {{logsetName}}',
  CLS_TOPIC_FOREIGN_OWNED: 'CLS 主题 {{topicName}} 已存在但属于其他栈，拒绝采用',
  CLS_LOGSET_FOREIGN_OWNED: 'CLS 日志集 {{logsetName}} 已存在但不属于本应用，拒绝采用',
  CREATING_CLS_LOGSET: '正在创建 CLS 日志集：{{logsetName}}',
  CREATING_CLS_TOPIC: '正在创建 CLS 主题：{{topicName}}',
  CREATING_CLS_INDEX: '正在为 CLS 主题创建索引：{{topicName}}',
  DELETING_CLS_TOPIC: '正在删除 CLS 主题：{{id}}',
  DELETING_CLS_INDEX: '正在删除 CLS 主题索引：{{topicName}}',
  CLS_LOG_DISABLED: '已为函数 {{functionName}} 关闭 CLS 日志投递',

  // Volcengine veFaaS dependent resources
  VEFAAS_DEPENDENT_RESOURCES_TRACKED: '依赖资源（TLS、IAM）已在状态中跟踪',
  VEFAAS_CAN_RETRY_DEPLOYMENT: '您可以重试部署 - 系统将复用现有的依赖资源',
  VEFAAS_FUNCTION_EXISTS_RECOVERY:
    '函数 {{functionName}} 已存在于云服务商（tainted 恢复），跳过创建并刷新状态',

  // CDN messages
  ENABLING_OSS_TRANSFER_ACCELERATION: '正在为存储桶 {{bucketName}} 开启 OSS 传输加速',
  OSS_TRANSFER_ACCELERATION_ENABLED: '存储桶 {{bucketName}} 的 OSS 传输加速已开启',
  OSS_TRANSFER_ACCELERATION_ENABLE_FAILED: '开启存储桶 {{bucketName}} 的传输加速失败：{{error}}',
  CREATING_CDN_DISTRIBUTION: '正在为 {{domain}} 创建 CDN 加速域名，源站为 {{origin}}',
  CDN_DEPLOYING_CERTIFICATE: '正在为 CDN 域名 {{domain}} 部署 SSL 证书',
  CDN_DOMAIN_DELETED: 'CDN 域名 {{domain}} 已删除',
  CDN_DOMAIN_DELETE_FAILED: '删除 CDN 域名 {{domain}} 失败：{{error}}',
  CDN_CERT_UNCHANGED_SKIPPED: '{{domain}} 的证书未变化（哈希一致），跳过证书部署',
  FAILED_TO_REFRESH_STATE: '刷新 {{resourceType}} {{name}} 的状态失败',
  FAILED_TO_UPLOAD_BUCKET_FILES: '上传文件到存储桶失败，但存储桶已创建并保存到状态：{{error}}',
  FAILED_TO_ENABLE_ACCELERATION: '无法为存储桶 {{bucketName}} 开启传输加速',
  CDN_ACCELERATE_CONFIG_CHANGED:
    '无法通过更新操作更改存储桶 {{bucketName}} 的 CDN/加速配置。请使用销毁重建操作来更改 CDN 或加速配置。',
  BINDING_REMOVING_DOMAIN: '正在移除存储桶 {{bucketName}} 的自定义域名绑定 {{domain}}',

  // 火山引擎 TOS 存储桶域名（issue #294）
  TOS_CUSTOM_DOMAIN_BOUND: '自定义域名 {{domain}} 已绑定到 TOS 存储桶 {{bucketName}}',
  TOS_CUSTOM_DOMAIN_UNBOUND: '自定义域名 {{domain}} 已从 TOS 存储桶 {{bucketName}} 解绑',
  TOS_TRANSFER_ACCELERATION_DISABLED: 'TOS 存储桶 {{bucketName}} 的传输加速已关闭',
  CDN_DOMAIN_CREATED: 'CDN 域名 {{domain}} 创建成功',
  CDN_CERT_UPLOAD_FAILED: 'CDN 证书上传未返回证书 ID',
  DNS_ZONE_NOT_FOUND:
    '域名 {{domain}} 未托管在火山引擎云解析（TrafficRoute）。请将该域名托管到火山云解析，或手动配置 CNAME 记录。',
  DNS_RECORD_CREATED: 'DNS 记录 {{domain}} 创建成功',
  DNS_RECORD_UPDATED: 'DNS 记录 {{domain}} 更新成功',
  DNS_RECORD_EXISTS: 'DNS 记录 {{domain}} 已指向 {{value}}，直接采纳',
  DNS_RECORD_FOREIGN_EXISTS:
    '{{domain}} 已存在指向其他地址的 CNAME 记录；si 不会修改非 si 管理的记录。请将其指向 {{value}} 或删除后重新部署。',
  TOS_DIRECT_BINDING_PEM_NOT_SUPPORTED:
    '存储桶 "{{key}}"：绑定 "{{domain}}" —— TOS 直连域名绑定通过 ID（`certificate_id`）引用证书；TOS 不提供存储桶域名证书上传 API，因此不支持内联 PEM（`certificate_body`/`certificate_private_key`）。请将证书上传到火山引擎证书中心并传入其 ID。',

  // CDN 能力校验（issue #283，与 #282 共享注册表）
  BUCKET_BINDING_PROTOCOL_REMOVED:
    '存储桶 "{{key}}"：绑定 "{{domain}}" 上的 `protocol` 字段已在 v1 移除，且从未被任何 provider 应用过。请移除该字段——HTTPS 服务跟随证书，HTTP→HTTPS 跳转使用 `cdn.force_redirect_https`。',
  CDN_SCOPE_MIGRATION_REQUIRED:
    '存储桶 "{{key}}"：CDN `scope` 值 `domestic` 已在 v1 更名。请在绑定 "{{domain}}" 上使用 `chinese_mainland`（中国大陆境内加速，需 ICP 备案）。',
  CDN_TYPE_NOT_SUPPORTED_BY_PROVIDER:
    'cdn_type `{{cdnType}}` 不被 provider `{{provider}}` 支持。支持的取值：{{supported}}。',
  CDN_NOT_SUPPORTED_ON_BUCKET_DOMAIN:
    '存储桶 "{{key}}"：provider `{{provider}}` 尚未实现绑定 "{{domain}}" 上的 CDN 加速——请移除 `cdn` 配置块或手动配置 CDN。',
  CDN_NOT_SUPPORTED_ON_EVENT_DOMAIN:
    '事件 "{{eventKey}}"：provider `{{provider}}` 尚未实现事件域名的 CDN 加速——请移除 `cdn` 配置块或手动配置 CDN。',
  FORCE_REDIRECT_HTTPS_REQUIRES_CERTIFICATE:
    '存储桶 "{{key}}"：绑定 "{{domain}}" 上的 `cdn.force_redirect_https` 需要提供证书——请提供 `certificate_id` 或同时提供 `certificate_body` 与 `certificate_private_key`。',
  EVENT_CDN_SCOPE_MIGRATION_REQUIRED:
    '事件 "{{eventKey}}"：CDN `scope` 值 `domestic` 已在 v1 更名。请使用 `chinese_mainland`（中国大陆境内加速，需 ICP 备案）。',
  EVENT_FORCE_REDIRECT_HTTPS_REQUIRES_CERTIFICATE:
    '事件 "{{eventKey}}"：`cdn.force_redirect_https` 需要提供证书——请提供 `certificate_id` 或同时提供 `certificate_body` 与 `certificate_private_key`。',
  CDN_DOMAIN_EXISTS_NOT_OWNED:
    'CDN 域名 "{{domain}}" 已存在，但其源站未指向存储桶 "{{bucketName}}"——si 不会接管它。请先移除已有 CDN 域名或手动配置 CDN。',

  // v1 存储桶域名（issue #279）：旧写法直接拒绝并给出迁移映射
  BUCKET_DOMAIN_MIGRATION_REQUIRED:
    '存储桶 "{{key}}"：v1 起不再支持旧版 "domain" 字段。请改用 "domains" 列表声明绑定 —— `domain: example.com` 改为 `- domain_name: example.com`；`domain` 对象中的证书/协议/CDN 选项原样放入对应列表条目；`www_bind_apex: true` 改为显式的 `- domain_name: www.<主机名>` 条目。迁移指南见：https://github.com/geek-fun/serverlessinsight/issues/279',
  BUCKET_WEBSITE_DOMAIN_MIGRATION_REQUIRED:
    '存储桶 "{{key}}"：v1 起不再支持旧版 "website.domain" 字段。请将该绑定移至顶层 "domains" 列表（字段不变）。迁移指南见：https://github.com/geek-fun/serverlessinsight/issues/279',
  BUCKET_WWW_BIND_APEX_MIGRATION_REQUIRED:
    '存储桶 "{{key}}"："www_bind_apex" 已在 v1 移除。请将 www 主机声明为显式绑定条目：`- domain_name: www.<主机名>`（证书/协议/CDN 选项保持不变）。迁移指南见：https://github.com/geek-fun/serverlessinsight/issues/279',
  BUCKET_DOMAIN_ACCELERATE_MIGRATION_REQUIRED:
    '存储桶 "{{key}}"：按域名声明的 "accelerate" 已在 v1 移除。传输加速是存储桶级特性 —— 请在存储桶上声明 `accelerate: true`。迁移指南见：https://github.com/geek-fun/serverlessinsight/issues/279',
  BUCKET_DOMAINS_DUPLICATE:
    '存储桶 "{{key}}"：自定义域名绑定 "{{domain}}" 重复。绑定以归一化主机名标识 —— 请移除重复条目。',
  BUCKET_DOMAINS_WILDCARD_CONFLICT:
    '存储桶 "{{key}}"：精确域名 "{{exact}}" 与覆盖它的泛域名 "{{wildcard}}" 冲突。拒绝共存 —— 请将绑定拆分到两个存储桶。',
  BUCKET_DOMAINS_PROVIDER_NOT_SUPPORTED:
    '存储桶 "{{key}}"：云服务商 "{{provider}}" 暂不支持自定义域名绑定（"domains"）。',
  BUCKET_ACCELERATE_PROVIDER_NOT_SUPPORTED:
    '存储桶 "{{key}}"：云服务商 "{{provider}}" 暂不支持存储桶级传输加速（"accelerate"）。',

  // Bucket IAM Policy messages
  BUCKET_POLICY_APPLYING: '正在为存储桶 {{bucketName}} 应用 IAM 策略',
  BUCKET_POLICY_APPLIED: 'IAM 策略已应用于存储桶 {{bucketName}}',
  BUCKET_POLICY_DELETED: 'IAM 策略已从存储桶 {{bucketName}} 移除',
  OSS_BUCKET_POLICY_SET: 'OSS 存储桶 {{bucketName}} 策略已设置',
  OSS_BUCKET_POLICY_DELETED: 'OSS 存储桶 {{bucketName}} 策略已删除',
  COS_BUCKET_POLICY_SET: 'COS 存储桶 {{bucketName}} 策略已设置',
  COS_BUCKET_POLICY_DELETED: 'COS 存储桶 {{bucketName}} 策略已删除',
  TOS_BUCKET_POLICY_SET: 'TOS 存储桶 {{bucketName}} 策略已设置',
  TOS_BUCKET_POLICY_DELETED: 'TOS 存储桶 {{bucketName}} 策略已删除',

  // Auth / Login / Logout / Whoami 消息
  LOGIN_ALREADY_LOGGED_IN: '已登录为 {{userEmail}}（组织: {{orgName}}）。重新认证？[y/N]',
  LOGIN_REVOKING_OLD_KEY: '正在撤销旧的 API 密钥...',
  LOGIN_CHOOSE_METHOD: '请选择认证方式：',
  LOGIN_OPTION_BROWSER: '通过 Web 控制台登录（打开浏览器）',
  LOGIN_OPTION_API_KEY: '输入 API 密钥（粘贴已有密钥）',
  LOGIN_SELECT_CHOICE: '请输入选项 (1)：',
  LOGIN_ENTER_API_KEY: '请输入您的 API 密钥：',
  LOGIN_VALIDATING_KEY: '正在验证 API 密钥...',
  LOGIN_KEY_INVALID: '无效的 API 密钥，请检查后重试。',
  LOGIN_KEY_FORMAT_INVALID: 'API 密钥格式无效。格式应为：si_<prefix>_<secret>',
  LOGIN_STARTING_SERVER: '正在启动本地服务器以接收认证回调...',
  LOGIN_CALLBACK_ORIGIN_INVALID: '认证回调来自非预期的 Console 来源。',
  LOGIN_OPENING_BROWSER: '正在打开浏览器进行控制台授权...',
  LOGIN_BROWSER_UNAVAILABLE: '无法自动打开浏览器。\n请手动在浏览器中访问以下地址：\n{{url}}',
  LOGIN_SERVER_DONE: '已收到授权，正在完成登录...',
  LOGIN_SUCCESS: '✅ 已登录为 {{userEmail}} · 组织: {{orgName}}',
  LOGIN_SUCCESS_KEY: '✅ 已通过 API 密钥认证 · 组织: {{orgName}}',
  LOGIN_TIMEOUT: '登录超时，请重试。',
  LOGIN_SERVER_ERROR: '登录服务器错误：{{error}}',
  LOGIN_CANCELLED: '登录已取消。',
  LOGIN_PICK_LINE: '选择 ServerlessInsight 区域:',
  LOGIN_LINE_OPTION: '  {{index}}. {{name}}  ({{origin}})',
  LOGIN_LINE_PROMPT: '选择线路 [1-2]: ',
  LOGIN_LINE_MISMATCH:
    '该 API 密钥属于 {{keyLine}} 线，但当前正在向 {{line}} 线认证。请从 {{line}} 线控制台获取密钥——未保存任何内容。',
  LOGIN_ORG_MISMATCH:
    '授权组织 "{{actual}}" 与 --org {{expected}} 不一致。未保存任何内容。\n这把 API 密钥属于组织 "{{actual}}"。你可以：\n  - 改传 --org {{actual}}，或\n  - 在控制台为组织 "{{expected}}" 签发新的 API 密钥。',
  LOGIN_ORG_MISMATCH_ACTIVE: '当前激活 profile："{{profileKey}}"（组织：{{orgName}}）。',
  LOGIN_NEED_LINE: '该 API 密钥未携带线段。请传入 --line international|china 以便路由。',
  LOGIN_PROFILE_SAVED: '✅ 已保存 profile {{profileKey}}（当前激活）· {{userEmail}}',
  LOGIN_DIAG_LEGACY_FILE: '本地凭据为旧版单 profile 格式（consoleUrl: {{url}}）。',
  LOGIN_DIAG_LOCALHOST_URL: '本地凭据指向非生产环境（{{url}}），可能是本地开发服务器。',
  LOGIN_DIAG_LEGACY_KEY: '已存的 API 密钥未携带线段（旧格式）。',
  LOGIN_DIAG_MISSING_SLUG: '已存 profile "{{profileKey}}" 尚未验证组织 slug（占位键）。',
  LOGIN_HEAL_DEBUG: '修复 profile：{{from}} -> {{to}}',
  LOGIN_HEALED: '✅ 已修复并重新验证本地 profile {{profileKey}} · {{userEmail}}',
  LOGIN_HEAL_KEY_INVALID:
    '控制台拒绝了已存的 API 密钥（401/403）。已保留原 profile——请使用新密钥重新登录。',
  LOGIN_HEAL_UNREACHABLE: '暂时无法连接控制台验证本地凭据。已保留原 profile——请稍后重试。',
  LOGIN_HEAL_LINE_UNRESOLVED:
    '无法确定已存 profile 的线路。请执行：si login --si-api-key <密钥> --line <international|china>，或删除 ~/.serverlessinsight/credentials.json 后重新登录。',
  LOGIN_HEAL_SKIPPED: '无法自动修复本地 profile。请携带 API 密钥重新登录以刷新。',
  LOGIN_VALIDATE_UNREACHABLE: '暂时无法连接控制台验证 API 密钥。未保存任何内容。请检查网络后重试。',

  LOGOUT_REVOKING: '正在撤销 API 密钥...',
  LOGOUT_DELETING_CREDENTIALS: '正在删除存储的凭证...',
  LOGOUT_SUCCESS: '✅ 已退出 {{profileKey}}',
  LOGOUT_NOT_LOGGED_IN: '尚未登录。',
  LOGOUT_REVOKE_FAILED: '撤销 API 密钥失败：{{error}}',

  WHOAMI_LOGGED_IN: '已登录为 {{userEmail}}',
  WHOAMI_ORG: '组织: {{orgName}}',
  WHOAMI_CONSOLE: '控制台: {{url}}',
  WHOAMI_API_KEY: 'API 密钥: {{keyPrefix}}...',
  WHOAMI_NOT_LOGGED_IN: '尚未登录。请运行 `si login` 进行认证。',
  WHOAMI_KEY_ACTIVE: '活跃',
  WHOAMI_PROFILES_HEADER: '已存储的 profiles（{{count}}）：',
  WHOAMI_PROFILE: '{{marker}}{{profileKey}}  组织: {{orgName}}  密钥: {{keyPrefix}}...',
  WHOAMI_ACTIVE_MARK: '* ',
  WHOAMI_ACTIVE_SUFFIX: '（激活）',

  // 凭证消息
  CREDENTIAL_NOT_FOUND: '未找到凭证。',
  CREDENTIAL_CORRUPTED: '凭证文件已损坏，请重新运行 `si login`。',
  CREDENTIAL_FILE_PERMISSION: '警告：credentials.json 权限为 {{perms}}，建议设置为 0600',
  CREDENTIAL_KEY_EXPIRED: '存储的 API 密钥已过期，请重新运行 `si login`。',
  CREDENTIAL_KEY_REVOKED: 'API 密钥已被撤销。请运行 `si login` 或更新 SI_API_KEY。',
  CREDENTIAL_KEY_DISABLED: 'API 密钥已被管理员禁用。请联系您的管理员。',
  CREDENTIAL_NETWORK_ERROR: '无法连接到控制台，请检查网络连接。',
  CREDENTIAL_KEY_SCOPE: 'API 密钥没有服务 {{service}} 的 {{permission}} 权限',

  // SaaS 后端消息
  SAAS_BACKEND_LOADING_STATE: '正在从控制台加载状态...',
  SAAS_BACKEND_SAVING_STATE: '正在保存状态到控制台...',
  SAAS_BACKEND_LOCK_CHECK: '正在检查部署锁状态...',
  SAAS_BACKEND_NO_CREDENTIALS:
    'SaaS 状态后端需要登录 Console。\n请运行 `si login`，或：\n- 设置 SI_API_KEY 环境变量\n- 使用 --si-api-key 参数\n- 在 serverlessinsight.yml 中配置本地或存储桶后端',
  SAAS_BACKEND_CONSOLE_UNREACHABLE: '无法连接到控制台。部署需要控制台连接。',
  SAAS_ORG_MISMATCH:
    '目标组织 "{{declared}}" 与当前 API 密钥所属的组织 "{{actual}}" 不一致。请使用目标组织的凭据，或修改 YAML 或命令中的组织。',
  SAAS_ORG_UNVERIFIED:
    '无法验证 API 密钥是否属于组织 "{{org}}"。请运行 `si login`，或使用控制台能够验证所属组织的密钥。',
  SAAS_ORG_FROM_CREDENTIALS:
    '目标 org：{{orgName}}（来自凭据；可在 YAML 顶层声明 org 以显式固定目标组织）',
  SAAS_STATE_ORG_MISMATCH:
    'state 记录的归属 org（{{stateOrgId}}）与当前凭据所属 org（{{keyOrgId}}）不一致——可能是拿错了 API key，或该组织被删除后以同名重建。\n请核对凭据（`si login`）或组织状态后再试；未写入任何数据。',
  SAAS_LINE_INVALID: '未知线路 "{{value}}"。可用线路：{{lines}}。',
  SAAS_LINE_UNRESOLVED:
    '无法确定 {{operation}} 应使用哪条 ServerlessInsight 线路。\n请任选其一修复：\n- 运行 `si login`（选择区域）\n- 传入 `--line international|china`\n- 传入 `--org <slug>`（需与已存 profile 匹配）\n- 使用带线段的新版 API 密钥（在新版控制台创建）',
  SAAS_LINE_AMBIGUOUS_ORG:
    '组织 "{{org}}" 同时存在于多条线路（{{lines}}）。请传入 `--line <line>` 选择。',
  SAAS_LINE_CONFLICT:
    '线路冲突：{{source}} 指向 {{line}} 线，但解析结果为 {{resolvedLine}} 线。请对齐后重试。',
  SAAS_LINE_ENV_DEPRECATED:
    'SI_CONSOLE_LINE 已废弃：仅对不带线段的旧版 API 密钥生效，新版签发上线后将被移除。请在控制台创建新密钥。',
  SAAS_LINE_PROMPT_HEADER: '存储了多个 ServerlessInsight profile——为 {{operation}} 选择一个：',
  SAAS_LINE_PROMPT_OPTION: '  {{index}}. {{profileKey}}',
  SAAS_LINE_PROMPT_SELECT: '选择 profile [1-{{count}}]: ',

  // API 错误消息
  API_ERROR_401: 'API 密钥无效或已过期，请运行 `si login` 更新。',
  API_ERROR_403: '访问被拒绝，请联系管理员。',
  API_ERROR_404: '资源不存在。如果预期存在状态，请检查 app/service/stage 名称。',
  API_ERROR_409: '状态冲突：{{message}}',
  API_ERROR_NETWORK: '网络错误：{{message}}。请检查网络连接。',
  API_ERROR_UNKNOWN: 'API 错误 ({{status}})：{{message}}',

  // ===== `si migrate`——旧 state 迁移到 Console（docs/state-migration-saas.md）=====
  CMD_MIGRATE_DESC: '将 local/bucket 状态迁移到 Console（一次性操作；请先升级所有写入者的 CLI）',
  OPT_FORCE: '即使目标 stage 在 Console 已有状态，也作为新版本导入（保留历史）',
  OPT_NO_MARKER: '不在旧 state 中写入迁移标记（不推荐：cutover 完成前旧后端仍可写入）',
  OPT_DRY_RUN: '仅展示迁移映射与影响，不写任何一端',
  OPT_ROLLBACK: '清除旧 state 中的迁移标记（显式回退）',
  MIGRATE_NO_BACKEND_SOURCE:
    '没有可迁移的旧状态：该 stack 未配置 backend.state_manager（默认已走 Console），或已显式配置为 SAAS。',
  MIGRATE_NEED_CREDENTIALS: '需要 Console 凭据。请先运行 `si login`，或传入 --si-api-key。',
  MIGRATE_PREFLIGHT_OK: 'Console 身份确认：org {{orgName}}（{{orgId}}）',
  MIGRATE_WRITER_CONFIRMATION:
    '所有写入者（全部 CI 镜像与同事本机）是否都已升级到本版 CLI？旧版 CLI 无法识别迁移标记。确认后继续 (y/N)',
  MIGRATE_CONFIRMATION: '按上述计划执行迁移？(y/N)',
  MIGRATE_DRY_RUN_NOTICE: 'Dry run——未写任何一端（未上传 Console，未写标记）。',
  MIGRATE_TARGETS_HEADER: '迁移目标（org：{{orgName}}）——已存在的目标按名称映射，其余将自动创建：',
  MIGRATE_TARGET_APP_EXISTS: '  app "{{app}}" → 已存在，按名映射（{{appId}}）',
  MIGRATE_TARGET_APP_CREATE: '  app "{{app}}" → 将自动创建',
  MIGRATE_TARGET_SERVICE_EXISTS:
    '  service "{{service}}" → 已存在，按名映射（{{serviceId}}，provider {{provider}}）',
  MIGRATE_TARGET_SERVICE_CREATE: '  service "{{service}}" → 将自动创建（provider {{provider}}）',
  MIGRATE_TARGET_STAGE_NEW: '  stage {{stage}}：{{count}} 个资源 → 将注册 stage，导入为 v1',
  MIGRATE_TARGET_STAGE_EMPTY: '  stage {{stage}}：{{count}} 个资源 → 导入为 v1',
  MIGRATE_TARGET_STAGE_EXISTS:
    '  stage {{stage}}：{{count}} 个资源 → Console 已有 v{{version}}；--force 将作为新版本导入，否则该 stage 失败',
  MIGRATE_TARGETS_HINT:
    '目标按名称匹配。如需控制迁移去向（成员、命名等），可先在 Console 手动创建 app/service——si migrate 会映射到同名目标，不会重复创建。',
  MIGRATE_PROVIDER_MISMATCH_TARGET:
    'service "{{service}}" 已存在且 provider 为 "{{existingProvider}}"，与 YAML 的 "{{ymlProvider}}" 不一致——不支持向其导入 {{ymlProvider}} 状态。',
  MIGRATE_NOTHING_TO_MIGRATE: '所选源状态中没有可迁移的资源或共享状态。',
  MIGRATE_STAGE_NOT_FOUND: '旧状态中不存在 stage "{{stage}}"。',
  MIGRATE_PROVIDER_MISMATCH:
    'provider 不一致：state 为 "{{stateProvider}}"，YAML 为 "{{ymlProvider}}"。',
  MIGRATE_ALREADY_MARKED: '所选源状态已有迁移标记。',
  MIGRATE_UPLOADING: '正在上传 stage {{stage}} 到 Console...',
  MIGRATE_UPLOADED:
    '  ✓ stage {{stage}} → 版本 {{version}}{{deduped}}（app {{appId}}，service {{serviceId}}）',
  MIGRATE_UPLOADED_DEDUPLICATED: '（内容未变，已去重）',
  MIGRATE_VERIFY_FAILED:
    'stage {{stage}} 回读校验失败——未写迁移标记。请对比 Console 状态版本与旧状态后重新执行 `si migrate`。',
  MIGRATE_MARKER_WRITTEN: '已迁移的源状态分区现为只读（managedBy=saas）。',
  MIGRATE_MARKER_SKIPPED:
    '警告：使用了 --no-marker。cutover 完成前旧后端仍可写入——请立即完成 YAML 切换。',
  MIGRATE_ROLLBACK_NO_MARKER: '旧状态没有迁移标记——无需回滚。',
  MIGRATE_ROLLBACK_DONE: '已清除迁移标记，旧后端恢复可写。',
  MIGRATE_ROLLBACK_DONE_HINT:
    '如果已从 YAML 中删除 backend.state_manager 段，经旧后端部署前请先恢复该段。',
  MIGRATE_CUTOVER_STEPS:
    '切换后端前，请迁移所有将使用 SaaS 的分区。随后从 serverlessinsight.yml 中移除 backend.state_manager，在顶层声明 Console 组织，并对每个已迁移的分区运行 `si diff`。确认均无差异后再恢复部署。',
  MIGRATION_MARKER_REFUSED:
    '该状态已迁移至 ServerlessInsight Console（managedBy=saas），旧后端已关闭变更。\n  • 继续使用 Console：从 YAML 中删除 backend.state_manager 段并在顶层声明 org: <slug> 后重新部署。\n  • 确需经旧后端操作：运行 `si migrate --rollback` 清除标记。',
  MIGRATION_MARKER_WARN:
    '该状态已迁移至 Console（managedBy=saas）——此处展示的是只读副本，可能已过期。请勿从该后端部署。',
  SCOPE_KEY_PART_REQUIRED: "'{{label}}' 必填且不能为空",
  SCOPE_KEY_PART_INVALID:
    "'{{label}}' 的值 '{{part}}' 不是路径安全的：不能为空，不能包含 '/'、'\\'、'..' 或首尾空白",
  EFFECTIVE_CONFIG_UNKNOWN_PROVIDER:
    "未知 provider '{{provider}}'。支持的 provider：aliyun、tencent、volcengine、huawei、aws",
  EFFECTIVE_CONFIG_RESOURCE_UNSUPPORTED:
    "Provider '{{provider}}' 无法部署当前模板中的 '{{resource}}'。请先调整模板，再覆盖 provider。",
  EFFECTIVE_CONFIG_REGION_REQUIRED:
    '需要指定 region：通过 -r/--region 传入、在 YAML 的 provider.region 中设置，或设置 SI_REGION 环境变量',

  STATE_AGGREGATE_INVALID: '聚合状态文档格式损坏，请先恢复已验证的备份后再继续。',
  STATE_STORE_UPGRADE_REQUIRED:
    '状态 {{location}} 需要原位置格式升级。deploy、destroy 和 SaaS 交接会在规划或导入前自动完成升级。',
  STATE_PARTITION_PATCH_INVALID: '仅可修改部署归属和迁移元数据。',
  STATE_PLAN_BASE_CHANGED: '目标部署状态在规划后发生变化，请重新生成并批准计划后再继续。',
  STATE_SCOPED_VERSION_UNSUPPORTED: '不支持的状态版本 {{version}}',
  STATE_SCOPED_IDENTITY_MISMATCH: '状态身份与请求的部署作用域不匹配',
  STATE_SCOPED_IDENTITY_DETAILS_MISMATCH:
    '状态身份（{{stored}}）与绑定的部署作用域（{{requested}}）不匹配',
  STATE_WRITE_NOT_READY: '当前部署范围的状态写入尚未就绪',
  STATE_BUCKET_NOT_FOUND:
    '状态存储 bucket 不存在（{{code}}）。请创建 bucket 或修正 backend.state_manager 配置——bucket 缺失不会被当作空状态',
  STATE_BUCKET_ACCESS_DENIED:
    '状态存储 bucket 访问被拒绝（{{code}}）。请检查存储凭据——鉴权失败永远不会被当作空状态',
  STATE_STORAGE_CREDENTIALS_MISSING:
    'State 存储需要 {{provider}} 的凭证。请配置该云厂商的凭证环境变量，不会复用其他云厂商的业务部署凭证。',
  SAAS_REGIONAL_SCOPE_UNSUPPORTED:
    'Console（{{consoleUrl}}）尚不支持区域部署状态（缺少 scope protocol 能力）。仅升级 CLI 无法安全隔离区域——请升级 Console，或在未隔离部署场景下继续使用旧版 CLI',
  SAAS_STATE_SCOPE_MISMATCH:
    'Console 返回的是 stage {{storedStage}} / region {{storedRegion}} 的状态，但本次命令目标是 stage {{stage}} / region {{region}}。拒绝混用区域 scope',
  SAAS_READ_ONLY_WRITE_REFUSED: '该 SaaS 后端实例以只读模式创建（diff/show），拒绝状态写入',
  SAAS_WRITE_BLOCKED_UNSCOPED_STATE:
    'Console 上 stage {{stage}} 的当前状态没有记录区域 scope（早于区域隔离）。请先在 Console 侧完成该服务的迁移，再向 region {{region}} 部署——直接写入会覆盖其他区域的状态',
  REGIONAL_MIGRATION_UNSUPPORTED_SOURCE:
    '期望旧版 V3.0 状态聚合，但发现版本 "{{version}}"。没有可升级的内容',
  REGIONAL_MIGRATION_SOURCE_MANAGED_BY_SAAS:
    '该旧版状态已迁移至（并归）ServerlessInsight Console 所有（managedBy=saas）。状态升级会生成无标记的本地副本，重新引入双写风险——已拒绝。请继续使用 Console 后端；或仅在你明确要交还所有权时先运行 `si migrate --rollback`',
  REGIONAL_MIGRATION_INCOMPLETE_STAGE_COVERAGE:
    '自动升级必须保留所有 stage 中的每个资源。当前源数据覆盖不完整，请核对源状态和恢复记录后再重试。',
  REGIONAL_MIGRATION_PENDING:
    'State 升级 {{opId}} 尚未完成。请使用已审查的区域绑定重新执行 deploy、destroy 或 migrate 以继续。',
  SAAS_STATE_BASE_UNKNOWN: '请先读取区域状态，再保存或开始部署。',
  REGIONAL_LOCK_STALE:
    '状态已锁定（检测到可能过期的锁）。\n{{info}}\n确认没有其他操作正在运行后，可执行：\n  si force-unlock {{id}}',
  REGIONAL_LOCK_TIMEOUT: '等待 {{seconds}} 秒后仍无法获取锁。\n{{info}}',
  REGIONAL_LOCK_FAILED: '无法获取锁。\n{{path}}',
  MIGRATE_SOURCE_FORMAT_INVALID: '源后端在自动准备后未提供有效的单部署 V4 视图，尚未导入任何状态。',
  MIGRATE_TARGET_REGIONAL_REQUIRED:
    '目标服务仍使用旧版状态。请先完成控制台侧的区域绑定和激活，再导入区域状态。',
  SAAS_STATE_ACK_INVALID:
    '状态服务未确认有效的区域快照和内容哈希。已拒绝推测下一版本，请升级服务端以支持作用域协议 3。',

  REGIONAL_MIGRATION_PROVIDER_MISMATCH:
    '源状态记录的 provider 为 "{{source}}"，命令选择的是 "{{effective}}"。升级保留源 provider，业务部署参数不会重写历史资源归属。',
  REGIONAL_MIGRATION_UNKNOWN_REGION_REQUIRED:
    '部分资源没有区域证据（早于区域隔离的状态）。请使用 --bind-unknown-region <region> 重新运行以显式绑定区域——CLI 绝不会从 YAML 或文件名猜测历史区域',
  REGIONAL_MIGRATION_SOURCE_CHANGED:
    '格式升级期间源状态发生了变化。为避免覆盖已有状态，请先核对源状态和保留的恢复记录，再重试原操作。',
  REGIONAL_MIGRATION_APPLIED:
    'State 已在原位置升级（操作 {{opId}}）。各 stage/provider/region 分区共用原文件或 Bucket key。继续处理当前操作。',
  REGIONAL_MIGRATION_PARTIAL_FAILURE:
    'State 升级中断（操作 {{opId}}）：{{error}}。请保留源备份和迁移记录，重新运行同一操作以继续。',
  REGIONAL_MIGRATION_BACKUP_MISSING:
    'State 升级 {{opId}} 的原始备份缺失，无法安全恢复。请先恢复该备份，再重试原操作。',
  REGIONAL_MIGRATION_UNKNOWN_ITEM: '  • [{{stage}}] {{logicalId}}（{{kind}}）',

  OPT_BIND_UNKNOWN_REGION: '将没有区域证据的资源显式绑定到该区域',
  HTTP_TRIGGER_AUTH_TYPE_REQUIRED:
    "HTTP 触发器 '{{functionName}}' 需要设置 'auth_type'（public 或 iam）",
  CREATING_HTTP_TRIGGER: "正在为函数 '{{functionName}}' 创建 HTTP 触发器 '{{triggerName}}'...",
  HTTP_TRIGGER_CREATED: "HTTP 触发器 '{{triggerName}}' 已为函数 '{{functionName}}' 创建成功",
  UPDATING_HTTP_TRIGGER: "正在重新创建函数 '{{functionName}}' 的 HTTP 触发器...",
  DELETING_HTTP_TRIGGER: "正在删除函数 '{{functionName}}' 的 HTTP 触发器 '{{triggerName}}'...",
  HTTP_TRIGGER_DELETED: "HTTP 触发器 '{{triggerName}}' 已删除",
  HTTP_TRIGGER_NOT_FOUND: "HTTP 触发器 '{{triggerName}}' 在云平台中不存在，跳过删除",
  CREATING_CUSTOM_DOMAIN: "正在创建自定义域名 '{{domainName}}'...",
  CUSTOM_DOMAIN_CREATED: "自定义域名 '{{domainName}}' 已创建",
  UPDATING_CUSTOM_DOMAIN: "正在更新自定义域名 '{{domainName}}'...",
  DELETING_CUSTOM_DOMAIN: "正在删除自定义域名 '{{domainName}}'...",
  CUSTOM_DOMAIN_DELETED: "自定义域名 '{{domainName}}' 已删除",
  DOMAIN_NOT_SUPPORTED_PROVIDER: "当前云平台 '{{provider}}' 不支持自定义域名",
  // 函数域名绑定（issue #286）
  FUNCTION_DOMAIN_MIGRATION_REQUIRED:
    '函数 "{{fnKey}}"：旧版单对象 "domain" 字段已不再支持，请改为 "domains" 列表声明自定义域名',
  FUNCTION_DOMAINS_PROVIDER_NOT_SUPPORTED:
    '函数 "{{fnKey}}"：云平台 "{{provider}}" 不支持函数自定义域名绑定（"domains"）',
  FUNCTION_DOMAINS_HTTP_TRIGGER_REQUIRED:
    '函数 "{{fnKey}}"：声明 "domains" 需要同时配置 HTTP 触发器（"triggers.http"）——域名路由依赖其创建的函数 URL',
  FUNCTION_DOMAINS_AUTH_TYPE_PUBLIC_REQUIRED:
    '函数 "{{fnKey}}"：声明 "domains" 时 triggers.http.auth_type 必须为 "public"',
  FUNCTION_DOMAINS_ACCESS_PUBLIC_REQUIRED:
    '函数 "{{fnKey}}"：声明 "domains" 时 triggers.http.access（若声明）必须包含 "public"——仅内网可达的函数 URL 无法服务自定义域名',
  FUNCTION_DOMAINS_WILDCARD_NOT_SUPPORTED:
    '函数 "{{fnKey}}"：云平台 "{{provider}}" 不支持泛域名 "{{domain}}"',
  FUNCTION_DOMAINS_INVALID_PATH:
    '函数 "{{fnKey}}"：无效的路由路径 "{{path}}"——路径必须以 "/" 开头，且最多只能包含一个位于末尾的 "*"（如 "/api/*"）',
  FUNCTION_DOMAINS_DUPLICATE_BINDING:
    '函数 "{{fnKey}}"：域名 "{{domain}}" 上存在重复的路由绑定 "{{path}}"',
  FUNCTION_DOMAINS_PROTOCOL_MISMATCH:
    '域名 "{{domain}}"："{{fnKey}}" 与 "{{otherFnKey}}" 声明的 protocol 不一致——protocol 是域名级配置，同域名的所有绑定必须一致',
  FUNCTION_DOMAINS_CERTIFICATE_MISMATCH:
    '域名 "{{domain}}"："{{fnKey}}" 与 "{{otherFnKey}}" 声明的证书不一致——证书是域名级配置，同域名的所有绑定必须一致',
  FUNCTION_DOMAINS_PATH_CONFLICT:
    '域名 "{{domain}}"：函数 "{{fnKey}}" 与 "{{otherFnKey}}" 声明了相同的路由路径 "{{path}}"——同域名路由路径不允许完全重复（嵌套前缀如 "/api/*" 与 "/*" 是允许的）',
  FUNCTION_DOMAIN_EXISTS_NOT_OWNED:
    "自定义域名 '{{domainName}}' 已存在但不受本 stack 管理（其路由未指向本 stack 的函数）",
  FUNCTION_DOMAIN_OWNED_ADOPT: "收编本 stack 此前创建的自定义域名 '{{domainName}}'",
  UPDATING_FUNCTION_DOMAIN_ROUTES:
    "正在更新自定义域名 '{{domainName}}' 的路由表（{{count}} 条路由）...",
  REMOVING_FUNCTION_DOMAIN_ROUTES:
    "正在从自定义域名 '{{domainName}}' 移除函数 '{{functionName}}' 的路由...",
  FUNCTION_DOMAIN_ROUTE_RELEASED:
    "函数 '{{functionName}}' 是自定义域名 '{{domainName}}' 的最后一个绑定——正在删除该域名",
  EVENT_FLUSH_FAILED: '部署事件冲刷失败（部署 {{deploymentId}}，{{count}} 条）：{{error}}',
  EVENT_REPLAY_FAILED: '事件队列文件 {{file}} 重放失败：{{error}}',
  INVALID_HTTP_TRIGGER_AUTH_TYPE:
    "无效的 HTTP 触发器 auth_type '{{authType}}'，必须为 'public' 或 'iam'",

  // Timer trigger messages (issue #258)
  TIMER_TRIGGER_NAME_REQUIRED: "函数 '{{functionName}}' 的定时触发器缺少必填字段 'name'",
  TIMER_TRIGGER_CRON_REQUIRED: "定时触发器 '{{name}}' 缺少必填字段 'cron'",
  TIMER_TRIGGER_DUPLICATE_NAME: "函数 '{{functionName}}' 存在重名的定时触发器 '{{name}}'",
  TIMER_TRIGGER_LIMIT_EXCEEDED:
    "函数 '{{functionName}}' 配置了 {{count}} 个定时触发器，云平台 {{provider}} 同函数上限为 {{max}} 个",
  SEMANTIC_TIMER_CRON_INVALID:
    "函数 '{{functionName}}' 的定时触发器 '{{name}}' cron 表达式 '{{cron}}' 非法：{{reason}}",
  TIMER_TRIGGER_NOT_SUPPORTED_PROVIDER: "当前云平台 '{{provider}}' 暂不支持定时触发器",
  TIMER_TRIGGER_PAYLOAD_NOT_SUPPORTED:
    "定时触发器 '{{name}}' 在云平台 {{provider}} 上不支持 'payload' 字段",
  CREATING_TIMER_TRIGGER: "正在为函数 '{{functionName}}' 创建定时触发器 '{{triggerName}}'...",
  TIMER_TRIGGER_CREATED: "定时触发器 '{{triggerName}}' 已为函数 '{{functionName}}' 创建成功",
  UPDATING_TIMER_TRIGGER: "正在重新创建函数 '{{functionName}}' 的定时触发器 '{{triggerName}}'...",
  DELETING_TIMER_TRIGGER: "正在删除函数 '{{functionName}}' 的定时触发器 '{{triggerName}}'...",
  TIMER_TRIGGER_DELETED: "定时触发器 '{{triggerName}}' 已删除",
  TIMER_TRIGGER_NOT_FOUND: "定时触发器 '{{triggerName}}' 在云平台中不存在，跳过删除",
  TIMER_TRIGGER_ALREADY_ATTACHED:
    "定时触发器 '{{triggerName}}' 已挂在函数 '{{functionName}}' 上，跳过创建",
  PLAN_DRIFT_TIMER_TRIGGER: '定时触发器与请求配置不同',
  PLAN_TIMER_TRIGGER_PROBE_FAILED: "探测函数 '{{functionName}}' 的定时触发器失败：{{error}}",

  // si-cron messages (issue #258)
  SI_CRON_EMPTY: 'si-cron 表达式为空',
  SI_CRON_WRONG_FIELD_COUNT:
    '应为 5 段（分 时 日 月 周）、带秒前缀的 6 段，或 @every <时长>；实际 {{count}} 段',
  SI_CRON_FIELD_INVALID: "字段 '{{field}}' 存在非法值 '{{value}}'",
  SI_CRON_FIELD_EMPTY: "字段 '{{field}}' 为空",
  SI_CRON_FIELD_RANGE: "字段 '{{field}}' 的值 '{{value}}' 超出范围 {{min}}-{{max}}",
  SI_CRON_STEP_INVALID: "字段 '{{field}}' 的步长 '{{step}}' 非法",
  SI_CRON_RANGE_DESCENDING: "字段 '{{field}}' 的区间 '{{range}}' 起止倒置",
  SI_CRON_EVERY_INVALID:
    "'@every {{duration}}' 不是合法时长；请使用形如 '30s'、'5m'、'1h'、'1d' 的写法",
  SI_CRON_EVERY_NOT_EXPRESSIBLE:
    '该 @every 间隔无法表达为 {{dialect}} 的 cron；请使用能整除的时长（15s、30s、1m、5m、15m、30m、1h、2h、6h、12h、1d）',
  SI_CRON_SHIFT_UNSUPPORTED:
    "cron '{{cron}}' 平移到 UTC+8 后会改变触发日期；请避免日/星期维度与 UTC 16 点及以后的整点组合跨月边界",
  SI_CRON_SECONDS_UNSUPPORTED: "cron '{{cron}}' 含非零秒位，5 段 crontab 云平台不支持",

  // Nested live-repair failures (issue #234 executor reconciles)
  NESTED_REPAIR_FAILED: "修复嵌套资源 '{{resource}}' 失败：{{error}}",

  // ===== Issue #251: previously hardcoded messages (now i18n) =====
  UNSUPPORTED_PROVIDER: '不支持的 provider：{{provider}}',
  FORCE_UNLOCK_NO_LOCATION_MODE: '无 location 模式不支持该操作',
  SHOW_LOADING_STATE: '正在加载状态：app {{app}}，service {{service}}，stage {{stage}}...',
  SHOW_SAAS_BACKEND_FALLBACK: 'SaaS 后端不可用：{{error}}，改用本地状态。',
  SHOW_REMOTE_BACKEND_FALLBACK: '从远端后端加载状态失败：{{error}}，改用本地状态。',
  SHOW_NO_RESOURCES: '状态中没有任何资源。',
  SHOW_STATE_LOCATION: '状态文件位置：{{stateLocation}}',
  SHOW_BACKEND_REMOTE: '后端：远端',
  SHOW_BACKEND_SAAS: 'Console（SaaS 状态存储）',
  SHOW_DEPLOY_HINT: '要部署资源，请执行：si deploy',
  SHOW_HEADER_DEPLOYED: '已部署资源',
  SHOW_CATEGORY_HEADER: '📦 {{label}}',
  SHOW_HEADER_SUMMARY: '概览',
  SHOW_SUMMARY_PROVIDER: '  提供商:      {{value}}',
  SHOW_SUMMARY_APP: '  应用:        {{value}}',
  SHOW_SUMMARY_SERVICE: '  服务:        {{value}}',
  SHOW_SUMMARY_STAGE: '  阶段:        {{value}}',
  SHOW_SUMMARY_RESOURCES: '  资源数:      {{value}}',
  SHOW_SUMMARY_LAST_UPDATED: '  最后更新:    {{value}}',
  SHOW_LOCKED_BY: '锁状态：被 {{user}} 锁定',
  SHOW_UNLOCKED: '锁状态：未锁定',
  APIGW_CHECKING_DNS_STATUS: '正在检查 DNS 记录状态...',
  APIGW_GROUP_CREATE_NO_ID: '创建 API 网关分组失败：未返回 groupId',
  APIGW_API_CREATE_NO_ID: '创建 API 失败：未返回 apiId',
  APIGW_GROUP_NO_SUBDOMAIN: 'API 分组 {{groupName}} 没有 subDomain，无法配置域名绑定',
  SG_INVALID_RULE_FORMAT: '安全组规则格式无效：{{rule}}',
  SG_CREATE_FAILED: '创建安全组失败',
  SG_SKIP_INVALID_INGRESS: '跳过无效的入方向规则：{{rule}}。{{error}}',
  SG_INGRESS_ALREADY_EXISTS: '入方向规则已存在，跳过：{{rule}}',
  SG_ADD_INGRESS_FAILED: '添加入方向规则失败：{{rule}}。{{error}}',
  SG_SKIP_INVALID_EGRESS: '跳过无效的出方向规则：{{rule}}。{{error}}',
  SG_EGRESS_ALREADY_EXISTS: '出方向规则已存在，跳过：{{rule}}',
  SG_ADD_EGRESS_FAILED: '添加出方向规则失败：{{rule}}。{{error}}',
  SG_AUTHORIZE_RULE_FAILED: '为 {{target}} 授权 {{ruleType}} 规则失败：{{error}}',
  SG_REVOKE_RULE_FAILED: '为 {{target}} 回收 {{ruleType}} 规则失败：{{error}}',
  SG_GET_INGRESS_FAILED: '获取入方向规则失败：{{error}}',
  SG_GET_EGRESS_FAILED: '获取出方向规则失败：{{error}}',
  FC3_FUNCTION_FAILED_STATE: 'FC3 函数 {{functionName}} 处于 Failed 状态（原因：{{reason}}）',
  FC3_TIMEOUT_ACTIVE: '等待 FC3 函数 {{functionName}} 变为 Active 超时',
  FC3_TIMEOUT_DELETED: '等待 FC3 函数 {{functionName}} 删除超时',
  NAS_CREATE_FS_FAILED: '创建 NAS 文件系统失败',
  NAS_CREATE_MOUNT_TARGET_FAILED: '创建 NAS 挂载点失败',
  NAS_LIST_MOUNT_TARGETS_FAILED: '列出挂载点失败：{{error}}',
  DNS_OPERATION_ERROR: 'DNS 操作出错：{{error}}',
  SLS_WAITING_PROJECT: '等待 SLS Project {{projectName}} 就绪（当前状态：{{status}}）',
  SLS_WAITING_LOGSTORE: '等待 SLS Logstore {{projectName}}/{{logstoreName}} 就绪...',
  OTS_WAITING_TABLE: '等待表 {{tableName}} 就绪...（第 {{attempt}}/{{maxAttempts}} 次）',
  OTS_TABLE_READY: '表 {{tableName}} 已就绪',
  OTS_TABLE_TIMEOUT: '等待表 {{tableName}} 就绪超时',
  OTS_CREATE_TABLE_FAILED: '创建表 {{tableName}} 失败：{{error}}',
  OTS_TABLE_CREATED: '表 {{tableName}} 创建成功',
  OTS_DESCRIBE_TABLE_FAILED: '查询表 {{tableName}} 失败：{{error}}',
  OTS_UPDATE_TABLE_FAILED: '更新表 {{tableName}} 失败：{{error}}',
  OTS_TABLE_UPDATED: '表 {{tableName}} 更新成功',
  OTS_TABLE_ALREADY_DELETED: '表 {{tableName}} 已删除或不存在',
  OTS_DELETE_TABLE_FAILED: '删除表 {{tableName}} 失败：{{error}}',
  OTS_TABLE_DELETED: '表 {{tableName}} 删除成功',
  CONTEXT_NO_IAC_FILE: '未找到 IaC 文件。已尝试：{{attemptedList}}',
  CONTEXT_NOT_FOUND: '上下文不存在',
  CONTEXT_IAC_REQUIRES_CONTEXT: '必须先设置上下文才能设置 IAC',
  RUNTIME_UNSUPPORTED_STANDARD: '不支持的标准 runtime：{{standardRuntime}}',
  SAAS_BACKEND_SET_STAGE_FIRST: 'SaaS 状态后端：请先调用 loadState() 设置 stage',
  SAAS_BACKEND_NO_DEPLOYMENT: 'SaaS 状态后端：没有可用的部署，请先调用 loadState()',
  SCF_RESOLVE_UIN_FAILED: '无法解析腾讯云账号 Uin，无法为资源打标签',
  VOLC_APIGW_CREATE_FAILED: 'API 网关 {{gatewayId}} 创建失败{{reason}}',
  VOLC_APIGW_DISAPPEARED: '等待 Running 期间 API 网关 {{gatewayId}} 消失了',
  VEFAAS_RELEASE_FAILED: 'veFaaS 函数 {{functionId}} 发布失败',
  VEFAAS_TIMEOUT_DELETED: '等待 veFaaS 函数 {{functionId}} 删除超时',
  VEFAAS_CREATE_NO_ID: 'CreateFunction 未返回函数 Id：{{functionName}}',
  IAC_FILE_NOT_FOUND: '文件不存在：{{path}}',
  RESOURCE_EVENT_NOT_FOUND: '事件不存在，逻辑 ID：{{logicalId}}',
  APIGW_GROUP_OWNED_REUSE: 'API 分组 {{groupName}} 已存在且归属本 stack，直接复用',
  APIGW_GROUP_ADOPT_REFUSED:
    'API 分组 {{groupName}} 已存在但不归属本 stack（缺少 {{tag}} 标签），拒绝接管，请人工处理。',
  APIGW_GROUP_CONFLICT_ADOPT:
    '创建冲突后发现 API 分组 {{groupName}} 带所有权标签（{{tag}}），幂等接管',
  APIGW_GROUP_INFO_AFTER_CREATE_FAILED: '创建后获取 API 分组信息失败：{{error}}',
  APIGW_GROUP_NO_SUBDOMAIN_CDN: 'API 网关分组 {{groupName}} 缺少 subDomain，无法作为 CDN 源站',
  APIGW_GROUP_INFO_AFTER_UPDATE_FAILED: '更新后获取 API 分组信息失败：{{error}}',
  APIGW_DOMAIN_UNCHANGED_SKIP: '域名配置未变化且此前已绑定，跳过 DNS 验证',
  RESOURCE_DATABASE_NOT_FOUND: '数据库不存在，逻辑 ID：{{logicalId}}',
  EXECUTOR_STATE_NOT_FOUND: '状态不存在：{{logicalId}}',
  RESOURCE_INSTANCE_ID_NOT_FOUND: '状态中不存在实例 ID：{{logicalId}}',
  DATABASE_TYPE_UNSUPPORTED: '不支持的数据库类型：{{type}}',
  RESOURCE_OWNERSHIP_TAG_ADOPT:
    '{{resourceType}} {{name}} 已存在且带所有权标签（{{tag}}），幂等接管',
  REFRESH_STATE_ES_APP: '刷新 ES 应用状态失败：{{appId}}',
  REFRESH_STATE_RDS_INSTANCE: '刷新 RDS 实例状态失败：{{instanceId}}',
  RESOURCE_TYPE_UNSUPPORTED: '不支持的资源类型：{{type}}',
  ES_DB_TYPE_VERSION_UNSUPPORTED: '不支持的 ES 数据库类型/版本：{{type}}-{{version}}',
  RESOURCE_FUNCTION_NOT_FOUND: '函数不存在，逻辑 ID：{{logicalId}}',
  FC3_UPLOADING_CODE: '正在将 {{zipPath}}（{{size}} MiB）上传到 OSS 存储桶 {{bucketName}}',
  FC3_BOOTSTRAP_BUCKET_FAILED:
    '无法为 FC3 代码准备 OSS 存储桶 {{bucketName}}。请检查网络连接及读取或创建存储桶的权限。',
  OSS_UPLOAD_PROGRESS: '正在将 {{objectKey}} 上传到 OSS（{{percent}}%）',
  OSS_UPLOAD_RETRY:
    '上传 {{objectKey}} 到 OSS 时中断（{{reason}}）。将在 {{delay}} 毫秒后进行第 {{retry}} 次重试，最多重试 {{max}} 次。',
  OSS_UPLOAD_FAILED:
    '上传 {{objectKey}} 到 OSS 失败（已尝试 {{attempts}} 次）。{{reason}}。解决问题后请重新运行 si deploy。',
  OSS_UPLOAD_ABORT_FAILED:
    '无法取消 {{objectKey}} 的 OSS 分片上传。请检查 oss:AbortMultipartUpload 权限并清理本次上传的残留分片。',
  OSS_UPLOAD_DENIED: 'OSS 拒绝访问，请检查凭证和 oss:PutObject 权限',
  OSS_UPLOAD_TIMEOUT: 'OSS 请求超时',
  OSS_UPLOAD_NETWORK: '无法连接到 OSS',
  OSS_UPLOAD_UNAVAILABLE: 'OSS 繁忙或暂时不可用',
  OSS_UPLOAD_INVALID: '请检查本地代码包和 OSS 请求配置',
  FC3_HTTP_TRIGGER_DEPENDENT_CLEANUP: "HTTP 触发器 '{{triggerName}}' 应在依赖资源清理前删除",
  FC3_CREATE_RECOVERABLE_RECONCILE:
    '创建函数 {{functionName}} 返回可恢复错误，正在与 provider 状态对账：{{error}}',
  FC3_FAILED_AFTER_CREATE: 'FC3 函数 {{functionName}} 创建后处于 Failed 状态（原因：{{reason}}）',
  FC3_FOUND_AFTER_CREATE_RECONCILE: '对账后在云上找到函数 {{functionName}}，继续部署流程',
  FC3_FOUND_AFTER_DELAYED_RECONCILE: '延迟对账后在云上找到函数 {{functionName}}，继续部署流程',
  REFRESH_STATE_FUNCTION: '刷新函数状态失败：{{name}}',
  RESOURCE_BUCKET_NOT_FOUND: '存储桶不存在，逻辑 ID：{{logicalId}}',
  RDS_DB_TYPE_VERSION_UNSUPPORTED: '不支持的 RDS 数据库类型/版本：{{type}}-{{version}}',
  RESOURCE_TABLE_NOT_FOUND: '表不存在，逻辑 ID：{{logicalId}}',
  REFRESH_STATE_TABLE: '刷新表状态失败：{{tableName}}',
  OTS_TABLE_MISSING_SKIP_DELETE:
    'provider 中找不到实例 {{instanceId}} 下的表 {{tableName}}，跳过删除',
  OTS_TABLE_TYPE_UNSUPPORTED: '不支持的表类型：{{type}}',
  OTS_ATTRIBUTE_NOT_FOUND: '找不到 key 对应的属性：{{key}}',
  LOCAL_HANDLER_NOT_FOUND: '在 {{handlerPath}} 中找不到 Handler "{{handlerMethod}}"，或它不是函数',
  LOCAL_EXECUTION_TIMEOUT: '函数执行超时（{{timeoutMs}}ms）',
  LOCAL_FUNCTION_NOT_FOUND: '找不到函数',
  LOCAL_FUNCTION_CODE_MISSING: '找不到函数代码配置',
  LOCAL_FUNCTION_EXECUTION_FAILED: '函数执行失败',
  LOCAL_HTTP_PROVIDER_UNSUPPORTED: '不支持 provider {{provider}} 的本地 HTTP 调用',
  LOCAL_VOLCENGINE_MODE_UNSUPPORTED:
    '本地 veFaaS HTTP 调用仅支持 node14/v1 和 node20/v1 代码包（函数：{{functionName}}）。暂不模拟容器、原生运行时及其他语言。',
  LOCAL_VOLCENGINE_BINARY_UNSUPPORTED:
    '本地 veFaaS HTTP 调用仅支持 UTF-8 请求体。暂不模拟包含无效 UTF-8 的二进制请求体，也不假定 base64 事件协议。',
  LOCAL_VOLCENGINE_INVALID_RESPONSE:
    '本地 veFaaS 响应无效：请返回对象，可包含整数 statusCode（200-599）、字符串值的 headers 和字符串 body。暂不模拟二进制响应。',
  LOCAL_EVENT_TYPE_UNSUPPORTED: '本地事件端点仅支持 API_GATEWAY 触发器。',
  LOCAL_SCF_EVENT_UNSUPPORTED:
    '本地 SCF 模拟覆盖函数所属的函数 URL，而非 API Gateway 事件（未部署腾讯云 API 网关）。请在 /si_functions/<function-key>/<path> 调用函数 URL。',
  LOCAL_SCF_MODE_UNSUPPORTED:
    '本地 SCF HTTP 调用仅支持 {{runtimes}} 代码包（函数：{{functionName}}）。暂不模拟容器、Web 函数及其他语言。',
  LOCAL_SCF_BINARY_REQUEST_UNSUPPORTED:
    '本地 SCF HTTP 调用仅支持 UTF-8 请求体。函数 URL 事件不含 isBase64Encoded 字段，因此不模拟二进制请求体。',
  LOCAL_SCF_BINARY_RESPONSE_UNSUPPORTED:
    '本地 SCF 响应不支持二进制响应体：函数 URL 响应不含 isBase64Encoded 字段，因此不模拟 isBase64Encoded 响应。',
  LOCAL_SCF_INVALID_RESPONSE:
    '本地 SCF 响应无效：请返回字符串或 JSON 对象，或返回包含可选整数 statusCode（200-599）、字符串值 headers 与字符串 body 的对象。',
  LOCAL_PORT_CLOSED: '端口在收到响应前已关闭',
  LOCAL_WORKER_EXITED: 'Worker 退出，退出码 {{code}}',
  REFRESH_STATE_BUCKET: '刷新存储桶状态失败：{{name}}',
  RESOURCE_SPACE_ID_NOT_FOUND: '状态中不存在 Space ID：{{logicalId}}',
  REFRESH_STATE_ES_SPACE: '刷新 ES 空间状态失败：{{spaceId}}',
  IAM_POLICY_READ_INVALID: '策略 {{policyName}} 返回了无效的策略文档',
  SCF_HTTP_TRIGGER_ID_UNAVAILABLE: '无法记录函数 {{functionName}} 的云端 HTTP 触发器标识',
  SCF_HTTP_TRIGGER_ALREADY_ATTACHED:
    'HTTP 触发器 {{triggerName}} 已绑定到 {{functionName}}，跳过创建',
  SCF_HTTP_TRIGGER_ALREADY_EXISTS:
    'HTTP 触发器 {{triggerName}} 在 {{functionName}} 上已存在，继续：{{error}}',
  SCF_HANDLER_IMMUTABLE:
    '腾讯云 SCF 的 Handler 不可变，无法在更新时修改（{{oldHandler}} -> {{newHandler}}）。请删除后重建函数。',
  SCF_RUNTIME_IMMUTABLE:
    '腾讯云 SCF 的 Runtime 不可变，无法在更新时修改（{{oldRuntime}} -> {{newRuntime}}）。请删除后重建函数。',
  RESOURCE_CLUSTER_ID_NOT_FOUND: '状态中不存在 Cluster ID：{{logicalId}}',
  REFRESH_STATE_CLUSTER: '刷新集群状态失败：{{clusterId}}',
  VOLC_BACKEND_FUNCTION_ID_UNRESOLVED:
    '无法解析 backend {{backend}} 的 veFaaS 函数 Id（functions.{{functionKey}} 在状态中没有 functionId）。请先部署函数。',
  VOLC_APIGW_NETWORK_REQUIRED:
    'events.{{eventKey}}：创建 API 网关实例需要 network（vpc_id + subnet_ids）配置，请补充到 event 配置中',
  VOLC_APIGW_ADOPT_REFUSED:
    'API 网关 {{gatewayName}} 已存在但不归属本 stack（缺少 {{tag}} 标签），拒绝接管，请人工处理。',
  VOLC_APIGW_CREATE_OR_REUSE_FAILED: '创建或复用 API 网关实例失败',
  VOLC_EXTERNAL_ROLE_SKIP_DELETE: '跳过删除外部管理的 IAM 角色：{{roleName}}（外部托管）',
  CONFIRMATION_STDIN_NOT_TTY:
    '需要交互式确认，但 stdin 不是 TTY。请在非交互环境中使用 --auto-approve (-y) 跳过确认。',
  RUNTIME_NOT_SUPPORTED_FOR_PROVIDER:
    'provider {{provider}} 不支持 runtime {{runtime}}。该 runtime 支持的 provider：{{supportedProviders}}',
  VOLC_API_FAILED: '火山引擎 {{service}} 调用失败：{{code}}: {{message}}',
  VOLC_API_REQUEST_ID: '（RequestId: {{requestId}}）',
  HUAWEI_DEPLOY_NOT_IMPLEMENTED:
    '华为云部署尚未实现。该 provider 目前只生成 HCL 模板、不做部署。请使用 Aliyun 或 Tencent provider，或参与贡献华为云部署支持。',
  CONTEXT_REGION_DEPRECATED: '警告：ROS_REGION_ID 环境变量已弃用，请改用 SI_REGION。',
  SHOW_CAT_FUNCTIONS: '函数',
  SHOW_CAT_API_GATEWAY: 'API 网关',
  SHOW_CAT_STORAGE: '存储',
  SHOW_CAT_DATABASES: '数据库',
  SHOW_CAT_DNS: 'DNS 记录',
  SHOW_CAT_OTHER: '其他资源',
  SHOW_TIME_JUST_NOW: '刚刚',
  SHOW_TIME_DAYS_AGO: '{{count}} 天前',
  SHOW_TIME_HOURS_AGO: '{{count}} 小时前',
  SHOW_TIME_MINUTES_AGO: '{{count}} 分钟前',

  // ===== Issue #251: CLI help text (commander) =====
  CMD_ROOT_DESC: 'ServerlessInsight 命令行工具',
  CMD_LOGIN_DESC: '登录 ServerlessInsight Console',
  CMD_LOGOUT_DESC: '吊销 API key 并清除本地凭证',
  CMD_WHOAMI_DESC: '显示当前登录状态',
  CMD_SHOW_DESC: '从状态中显示已部署资源',
  CMD_VALIDATE_DESC: '校验 serverless IaC yaml',
  CMD_DIFF_DESC: '展示配置与线上云环境的差异',
  CMD_PLAN_REMOVED:
    'plan 命令已被移除；请改用 diff 命令——两者接受完全相同的选项和参数。迁移方式：将 si plan 替换为 si diff，所有参数保持不变。',
  CMD_DEPLOY_DESC: '部署 serverless IaC yaml',
  CMD_DESTROY_DESC: '销毁 serverless 资源栈',
  CMD_LOCAL_DESC:
    '本地运行 Serverless 应用进行调试（不使用任何 state 后端——无需登录，不涉及云端状态）',
  CMD_FORCE_UNLOCK_DESC: '手动移除卡住的锁（谨慎使用）',
  OPT_SI_API_KEY_EXISTING: '使用已有的 API key 登录',
  OPT_FILE:
    '指定 yaml 文件；省略时使用工作目录中按 {{files}} 顺序找到的第一个文件（传入目录时在其中查找这些文件名）',
  OPT_FILE_REMOTE_REQUIRED:
    '指定 yaml 文件（远端后端必填）；省略时使用工作目录中按 {{files}} 顺序找到的第一个文件',
  OPT_STAGE: '指定 stage；省略时使用 "default"',
  OPT_REGION: '指定 region',
  OPT_PROVIDER: '指定 provider：{{values}}',
  OPT_ACCESS_KEY_ID: '指定 AccessKeyId',
  OPT_ACCESS_KEY_SECRET: '指定 AccessKeySecret',
  OPT_SECURITY_TOKEN: '指定 SecurityToken',
  OPT_NO_REFRESH: '跳过线上探测，仅对比配置与状态（无漂移检测）',
  OPT_SI_API_KEY: 'ServerlessInsight API key（覆盖 SI_API_KEY 环境变量）',
  OPT_ORG: 'Console 组织 slug（仅小写字母、数字、连字符，如 my-org）。断言：密钥必须属于该组织',
  OPT_LINE:
    'Console 线路：{{values}}。省略时按 API key 线段、yml org、激活的 profile、交互提示依次推断',
  HELP_ROOT_EXAMPLES:
    '典型工作流：\n  si login                                        登录 Console，profile 保存在本地\n  si diff -f serverlessinsight.yml -s prod        部署前预览变更\n  si deploy -f serverlessinsight.yml -s prod      部署资源栈\n  si show                                         查看已部署内容\n  si destroy                                      销毁资源栈\n\nSaaS state 命令需要 Console 凭据：先执行一次 si login，或在命令支持时显式传入 --si-api-key。执行 si <command> --help 查看完整选项。',
  // ── si config──
  CMD_CONFIG_DESC: '管理 SI SaaS 中的配置集与密钥',
  CMD_CONFIG_LIST_DESC: '列出 yaml 应用的配置集',
  CMD_CONFIG_SHOW_DESC: '查看生效值、继承来源和脱敏草稿差异',
  CMD_CONFIG_SET_DESC: '通过隐藏输入或 --stdin 修改一个草稿字段',
  CMD_CONFIG_VERSIONS_DESC: '查看已发布版本及当前生效版本',
  CMD_CONFIG_RELEASE_DESC: '将整份草稿发布为新的生效版本',
  CMD_CONFIG_ROLLBACK_DESC: '恢复该配置集的历史版本',
  CMD_CONFIG_DISCARD_DESC: '丢弃整份草稿，保留生效值',
  CMD_CONFIG_DELETE_DESC: '在草稿中删除一个本层字段',
  OPT_CONFIG_TYPE: '条目类型:string | number | boolean | json | yaml | text | secret',
  OPT_CONFIG_SCOPE: '目标配置集作用域:org | app | service | stage',
  OPT_CONFIG_DESCRIPTION: '配置项的可选描述',
  OPT_CONFIG_STDIN: '从 stdin 读取值而不是隐藏输入',
  OPT_CONFIG_VERSION: '目标版本号',
  OPT_CONFIG_REVISION: '要求修订号与 show 显示的修订号一致',
  CONFIG_DRAFT: '草稿',
  CONFIG_ACTIVE: '生效中',
  CONFIG_UNRELEASED: '未发布',
  CONFIG_SCOPE_CONFLICT: 'stage 层需要 --stage，其他层请移除 --stage。',
  CONFIG_SET_NAME_REQUIRED: '请指定单个配置集名称，例如 db。',
  CONFIG_LEGACY_COMMAND:
    '发布草稿请用 si config release <name>，恢复历史版本请用 si config rollback <name> --to N。',
  CONFIG_REVIEW_AGAIN: '修订号已变化或不可用，请重新运行 si config show。',
  CONFIG_SET_VALUE_PROMPT: '值(隐藏输入):',
  CONFIG_SET_STDIN_NOT_TTY: '当前终端不支持隐藏交互输入——请传 --stdin 通过管道输入值',
  CONFIG_SET_REF_INVALID: '配置引用 "{{ref}}" 必须是 <名称>.<键>',
  CONFIG_SET_INVALID_TYPE:
    '无效的配置项类型 "{{type}}"——支持:string、number、boolean、json、yaml、text、secret',
  CONFIG_SET_INVALID_SCOPE: '无效的配置作用域 "{{scope}}"——支持:org、app、service、stage',
  CONFIG_VERSION_INVALID: '无效的版本号 "{{version}}"——需要正整数',
  CONFIG_SET_AMBIGUOUS:
    '存在多个名为 "{{name}}" 的配置集({{matches}})——请传 --stage 或 --scope 明确目标',
  CONFIG_SET_VALUE_EMPTY: '配置值为空——未写入',
  CONFIG_SET_NO_SERVICE: '配置集需要服务上下文:SI SaaS 中未找到应用 "{{app}}" / 服务 "{{service}}"',
  CONFIG_SET_NOT_FOUND: '配置集 "{{name}}" 不存在',
  CONFIG_SET_MERGED: '已将 {{ref}} 保存到 {{name}} 的草稿',
  CONFIG_SET_CREATED: '已为 {{name}} [{{scope}}] 创建草稿',
  CONFIG_LIST_NO_APP: '应用 "{{app}}" 在 SI SaaS 中尚不存在——请先部署一次或在 Console 创建',
  CONFIG_LIST_EMPTY: '该应用下没有配置集',
  CONFIG_LIST_ROW: '{{name}}  生效={{active}}  修订号={{revision}}  {{draft}}',
  CONFIG_VERSIONS_ROW: 'v{{version}}  {{active}}  字段={{items}}  {{when}}  {{by}}  {{summary}}',
  CONFIG_RELEASED: '{{name}}  {{from}} → {{to}}。SDK 下次刷新成功后生效，注入值需重新部署。',
  CONFIG_DISCARDED: '已丢弃 {{name}} 的草稿',
  CONFIG_KEY_DELETED: '已从 {{name}} 的草稿中删除 {{ref}}',
  CONFIG_RESOLVE_REQUIRES_SAAS:
    '该 yaml 使用了 ${config_sets.*} 引用——部署时解析要求 SI SaaS 状态后端(type:SAAS)与凭据',
  CONFIG_RESOLVING_REFS: '正在从 SI SaaS 解析 {{count}} 个配置集引用…',
  CONFIG_REFS_RESOLVED: '已解析 {{count}} 个配置集引用',
  CONFIG_ITEM_NOT_FOUND:
    '配置引用解析失败:\n  {{refs}}\n已查找作用域:{{scopes}}。请核对 Console 中的名称或 API key 的范围绑定。',
  CONFIG_REF_APPLIED: '配置引用已应用于 {{field}}:{{ref}}@v{{version}}',
  CONFIG_RUNTIME_KEY_ISSUED: '运行时配置 key 已签发(rotated={{rotated}})',
  CONFIG_RUNTIME_TOKEN_INJECTED: '已将 SI_CONFIG_TOKEN / SI_CONSOLE_URL 注入函数环境变量',
  CONFIG_LOCAL_RESOLVE_FAILED: '本地运行的配置引用未解析:{{reason}}——快照文件未写入',
  CONFIG_LOCAL_SNAPSHOT_WRITTEN: '本地配置快照已写入 {{file}}({{count}} 条)',
  OPT_AUTO_APPROVE: '跳过部署前的计划交互确认',
  OPT_PARAMETER: '覆盖参数',
  OPT_DEBUG: '开启调试模式',
  OPT_WATCH: '开启文件监听',
  OPT_STRICT_PREFIX: '仅通过 /SI_* 前缀路由请求（禁用生产形态 URL 的直连解析）',

  // ===== Issue #250: agent-friendly CLI surface =====
  CMD_SCHEMA_DESC: '导出用于校验的 IaC JSON Schema（draft-07，自包含）',
  OPT_SCHEMA_OUTPUT: '将 JSON Schema 写入指定文件而不是 stdout',
  OPT_JSON: '将结果以机器可读 JSON 输出到 stdout（日志保持在 stderr）',
  OPT_NO_COLOR: '禁用彩色输出（同时遵循 NO_COLOR 环境变量）',
  SCHEMA_WRITTEN_TO: 'JSON Schema 已写入：{{path}}',
  ERROR_CODE: '错误码：{{code}}',
};
