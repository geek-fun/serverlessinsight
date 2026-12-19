import { createHash } from 'node:crypto';
import { ProviderEnum, buildFunctionRoleName } from '../../../../src/common';
import {
  createResource,
  deleteResource,
  deriveFc3ExecutionStatements,
  readResource,
  updateResource,
} from '../../../../src/stack/aliyunStack/fc3Resource';
import {
  Context,
  CURRENT_STATE_VERSION,
  FunctionDomain,
  NasStorageClassEnum,
  PartialResourceError,
  ResourceState,
  StateFile,
} from '../../../../src/types';

// Create mock operations
const mockedFc3Operations = {
  createFunction: jest.fn(),
  getFunction: jest.fn(),
  updateFunctionConfiguration: jest.fn(),
  updateFunctionCode: jest.fn(),
  deleteFunction: jest.fn(),
  createTrigger: jest.fn(),
  deleteTrigger: jest.fn(),
  listTriggers: jest.fn(),
  createCustomDomain: jest.fn(),
  updateCustomDomain: jest.fn(),
  getCustomDomain: jest.fn(),
  deleteCustomDomain: jest.fn(),
};
const mockedFc3Types = {
  functionToFc3Config: jest.fn(),
  extractFc3Definition: jest.fn(),
};
const mockedStateManager = {
  setResource: jest.fn(),
  removeResource: jest.fn(),
};
const mockedHashUtils = {
  computeZipContentHash: jest.fn(),
};
const mockedSlsOperations = {
  createProject: jest.fn(),
  getProject: jest.fn(),
  getProjectTags: jest.fn(),
  getLogstore: jest.fn(),
  createLogstore: jest.fn(),
  createIndex: jest.fn(),
  updateLogstore: jest.fn(),
  getIndex: jest.fn(),
  deleteProject: jest.fn(),
  deleteLogstore: jest.fn(),
  deleteIndex: jest.fn(),
  listLogStores: jest.fn(),
  waitForProject: jest.fn(),
  waitForLogstore: jest.fn(),
  addTags: jest.fn(),
};
const mockedRamOperations = {
  createRole: jest.fn(),
  getRole: jest.fn(),
  updateRoleTrustPolicy: jest.fn(),
  updateRolePolicy: jest.fn(),
  updateExecutionPolicyDocument: jest.fn(),
  updateManagedPolicies: jest.fn(),
  attachManagedPolicies: jest.fn(),
  deleteRole: jest.fn(),
};
const mockedEcsOperations = {
  createSecurityGroup: jest.fn(),
  deleteSecurityGroup: jest.fn(),
  getSecurityGroupRules: jest.fn(),
  authorizeSecurityGroupRules: jest.fn(),
  revokeSecurityGroupRules: jest.fn(),
};
const mockedNasOperations = {
  createAccessGroup: jest.fn(),
  createAccessRule: jest.fn(),
  createFileSystem: jest.fn(),
  createMountTarget: jest.fn(),
  listMountTargets: jest.fn(),
  deleteAccessGroup: jest.fn(),
  deleteFileSystem: jest.fn(),
  deleteMountTarget: jest.fn(),
};
const mockedOssOperations = {
  getBucket: jest.fn(),
  createBucket: jest.fn(),
  putFile: jest.fn(),
};
const mockedCasOperations = {
  getCertificate: jest.fn(),
};
const mockedLogger = {
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
};

jest.mock('../../../../src/common/aliyunClient', () => ({
  createAliyunClient: () => ({
    oss: mockedOssOperations,
    fc3: mockedFc3Operations,
    sls: mockedSlsOperations,
    ram: mockedRamOperations,
    ecs: mockedEcsOperations,
    nas: mockedNasOperations,
    cas: mockedCasOperations,
  }),
}));

jest.mock('../../../../src/common/logger', () => ({
  logger: {
    info: (...args: unknown[]) => mockedLogger.info(...args),
    error: (...args: unknown[]) => mockedLogger.error(...args),
    warn: (...args: unknown[]) => mockedLogger.warn(...args),
  },
}));

jest.mock('../../../../src/stack/aliyunStack/fc3Types', () => ({
  ...jest.requireActual('../../../../src/stack/aliyunStack/fc3Types'),
  functionToFc3Config: (...args: unknown[]) => mockedFc3Types.functionToFc3Config(...args),
  extractFc3Definition: (...args: unknown[]) => mockedFc3Types.extractFc3Definition(...args),
}));

jest.mock('../../../../src/common/stateManager', () => ({
  ...jest.requireActual('../../../../src/common/stateManager'),
  setResource: (...args: unknown[]) => mockedStateManager.setResource(...args),
  removeResource: (...args: unknown[]) => mockedStateManager.removeResource(...args),
}));

jest.mock('../../../../src/common/hashUtils', () => ({
  ...jest.requireActual('../../../../src/common/hashUtils'),
  computeZipContentHash: (...args: unknown[]) => mockedHashUtils.computeZipContentHash(...args),
}));

const mockedStatSync = jest.fn();
jest.mock('node:fs', () => ({
  ...jest.requireActual('node:fs'),
  default: {
    ...jest.requireActual('node:fs'),
    statSync: (...args: unknown[]) => mockedStatSync(...args),
  },
  statSync: (...args: unknown[]) => mockedStatSync(...args),
}));

jest.mock('../../../../src/common/constants', () => ({
  ...jest.requireActual('../../../../src/common/constants'),
  RAM_ROLE_PROPAGATION_DELAY_MS: 0,
  FC3_RECOVERY_GET_FUNCTION_DELAY_MS: 0,
}));

jest.mock('../../../../src/common/context');

import * as context from '../../../../src/common/context';

const initialState: StateFile = {
  version: CURRENT_STATE_VERSION,
  provider: 'aliyun',
  app: 'test-app',
  service: 'test-service',
  stages: {},
  resources: {},
};

describe('Fc3Resource', () => {
  const mockContext: Context = {
    stage: 'default',
    app: 'test-app',
    service: 'test-service',
    provider: ProviderEnum.ALIYUN,
    region: 'cn-hangzhou',
    accountId: '123456789012',
    accessKeyId: 'test-key',
    accessKeySecret: 'test-secret',
    iacLocation: 'test.yml',
    parameters: [],
    stages: {},
  };

  const testFunction = {
    key: 'test_fn',
    name: 'test-function',
    code: {
      runtime: 'nodejs20',
      handler: 'index.handler',
      path: 'test.zip',
    },
    memory: 512,
    timeout: 10,
    environment: {
      NODE_ENV: 'production',
    },
    storage: {},
  };

  const mockConfig = {
    functionName: 'test-function',
    runtime: 'nodejs20',
    handler: 'index.handler',
    memorySize: 512,
    timeout: 10,
    environmentVariables: { NODE_ENV: 'production' },
  };

  const mockDefinition = {
    functionName: 'test-function',
    runtime: 'nodejs20',
    handler: 'index.handler',
    memorySize: 512,
    timeout: 10,
    environment: { NODE_ENV: 'production' },
    codeHash: 'mock-code-hash',
  };

  const mockFunctionInfo = {
    functionName: 'test-function',
    functionArn: 'arn:acs:fc:cn-hangzhou:123456789012:function/test-function',
    functionId: 'func-123',
    runtime: 'nodejs20',
    handler: 'index.handler',
    memorySize: 512,
    timeout: 10,
    environmentVariables: { NODE_ENV: 'production' },
    lastModifiedTime: '2025-01-01T00:00:00Z',
    codeChecksum: 'provider-code-checksum',
  };

  beforeEach(() => {
    mockedFc3Types.functionToFc3Config.mockReturnValue(mockConfig);
    mockedFc3Types.extractFc3Definition.mockReturnValue(mockDefinition);
    mockedHashUtils.computeZipContentHash.mockResolvedValue('mock-code-hash');
    mockedFc3Operations.getFunction.mockResolvedValue(mockFunctionInfo);
    (context.getContext as jest.Mock).mockReturnValue(mockContext);

    // Mock dependent resource operations
    mockedRamOperations.createRole.mockResolvedValue({
      roleName: 'test-role',
      arn: 'acs:ram::123456789012:role/test-role',
    });
    mockedRamOperations.getRole.mockResolvedValue({
      roleName: 'test-role',
      arn: 'acs:ram::123456789012:role/test-role',
    });
    mockedRamOperations.updateRoleTrustPolicy.mockResolvedValue({
      roleName: 'test-role',
      arn: 'acs:ram::123456789012:role/test-role',
    });
    mockedRamOperations.updateRolePolicy.mockResolvedValue(undefined);
    mockedRamOperations.updateExecutionPolicyDocument.mockResolvedValue(undefined);
    mockedRamOperations.updateManagedPolicies.mockResolvedValue(undefined);
    mockedRamOperations.deleteRole.mockResolvedValue(undefined);
    mockedSlsOperations.createProject.mockResolvedValue({ projectName: 'test-sls' });
    mockedSlsOperations.getProject.mockResolvedValue(null);
    mockedSlsOperations.getProjectTags.mockResolvedValue([]);
    mockedSlsOperations.getLogstore.mockResolvedValue(null);
    mockedSlsOperations.createLogstore.mockResolvedValue({ logstoreName: 'test-logstore' });
    mockedSlsOperations.createIndex.mockResolvedValue({});
    mockedSlsOperations.deleteProject.mockResolvedValue(undefined);
    mockedSlsOperations.deleteLogstore.mockResolvedValue(undefined);
    mockedSlsOperations.deleteIndex.mockResolvedValue(undefined);
    mockedSlsOperations.addTags.mockResolvedValue(undefined);
    mockedSlsOperations.waitForProject.mockResolvedValue({
      projectName: 'test-sls',
      status: 'Normal',
    });
    mockedSlsOperations.waitForLogstore.mockResolvedValue({
      logstoreName: 'test-logstore',
      projectName: 'test-sls',
    });
    mockedEcsOperations.createSecurityGroup.mockResolvedValue({ securityGroupId: 'sg-123' });
    mockedEcsOperations.deleteSecurityGroup.mockResolvedValue(undefined);
    mockedNasOperations.createAccessGroup.mockResolvedValue({ accessGroupName: 'nas-access' });
    mockedNasOperations.createAccessRule.mockResolvedValue(undefined);
    mockedNasOperations.createFileSystem.mockResolvedValue({ fileSystemId: 'fs-123' });
    mockedNasOperations.createMountTarget.mockResolvedValue({
      mountTargetDomain: 'fs-123.nas.cn-hangzhou.com',
    });
    mockedNasOperations.deleteAccessGroup.mockResolvedValue(undefined);
    mockedNasOperations.deleteFileSystem.mockResolvedValue(undefined);
    mockedNasOperations.deleteMountTarget.mockResolvedValue(undefined);

    mockedOssOperations.getBucket.mockResolvedValue(null);
    mockedOssOperations.createBucket.mockResolvedValue({});
    mockedOssOperations.putFile.mockResolvedValue(undefined);

    mockedStatSync.mockReturnValue({ size: 1024 });

    mockedCasOperations.getCertificate.mockResolvedValue({ cert: 'c', key: 'k' });

    // Trigger/domain operations default to success to avoid cross-test contamination
    mockedFc3Operations.createTrigger.mockResolvedValue(undefined);
    mockedFc3Operations.deleteTrigger.mockResolvedValue(undefined);
    mockedFc3Operations.listTriggers.mockResolvedValue([]);
    mockedFc3Operations.createCustomDomain.mockResolvedValue(undefined);
    mockedFc3Operations.updateCustomDomain.mockResolvedValue(undefined);
    mockedFc3Operations.getCustomDomain.mockResolvedValue(null);
    mockedFc3Operations.deleteCustomDomain.mockResolvedValue(undefined);

    mockedStateManager.setResource.mockReturnValue(undefined);
    mockedStateManager.removeResource.mockReturnValue(undefined);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createResource', () => {
    it('should create a resource and refresh state from provider', async () => {
      const newState = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: expect.any(Array),
            lastUpdated: expect.any(String),
          },
        },
      };
      // Fresh deploy (no tainted state): no pre-check getFunction, only post-create refresh
      mockedFc3Operations.getFunction.mockResolvedValueOnce(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue(newState);

      const result = await createResource(mockContext, testFunction, initialState);

      expect(mockedFc3Types.functionToFc3Config).toHaveBeenCalledWith(testFunction);
      expect(mockedFc3Operations.createFunction).toHaveBeenCalledWith(
        expect.objectContaining({
          ...mockConfig,
          role: 'acs:ram::123456789012:role/test-role',
        }),
        'test.zip',
        undefined,
      );
      expect(mockedFc3Operations.getFunction).toHaveBeenCalledWith('test-function');
      expect(mockedHashUtils.computeZipContentHash).toHaveBeenCalledWith('test.zip');
      expect(mockedFc3Types.extractFc3Definition).toHaveBeenCalledWith(
        expect.objectContaining({
          ...mockConfig,
          role: 'acs:ram::123456789012:role/test-role',
        }),
        'mock-code-hash',
        expect.any(Object),
      );
      expect(mockedStateManager.setResource).toHaveBeenCalledTimes(2);
      expect(mockedStateManager.setResource).toHaveBeenLastCalledWith(
        expect.anything(),
        'functions.test_fn',
        expect.objectContaining({
          mode: 'managed',
          region: 'cn-hangzhou',
          definition: mockDefinition,
          instances: expect.arrayContaining([
            expect.objectContaining({
              sid: expect.stringContaining('si:aliyun:fc3'),
              id: 'test-function',
              functionName: 'test-function',
              runtime: 'nodejs20',
              handler: 'index.handler',
              memorySize: 512,
              timeout: 10,
            }),
          ]),
        }),
      );
      expect(result).toEqual(newState);
    });

    it('should write state twice on success: tainted after dependents, ready after function', async () => {
      // Fresh deploy: no pre-check getFunction, only post-create refresh
      mockedFc3Operations.getFunction.mockResolvedValueOnce(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const taintedState = { ...initialState, _tainted: true };
      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource
        .mockReturnValueOnce(taintedState)
        .mockReturnValueOnce(readyState);

      const result = await createResource(mockContext, testFunction, initialState);

      expect(mockedStateManager.setResource).toHaveBeenCalledTimes(2);
      const firstCall = mockedStateManager.setResource.mock.calls[0];
      expect(firstCall[2]).toMatchObject({ status: 'tainted' });
      const secondCall = mockedStateManager.setResource.mock.calls[1];
      expect(secondCall[2]).toMatchObject({ status: 'ready' });
      expect(result).toEqual(readyState);
    });

    it('should throw PartialResourceError with tainted state when createFunction fails', async () => {
      const createError = new Error('Create function failed');
      mockedFc3Operations.createFunction.mockRejectedValue(createError);

      const taintedState = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
                roleArn: 'acs:ram::123456789012:role/test-role',
                id: 'test-app-test-service-default-fc-role',
                type: 'ALIYUN_RAM_ROLE',
                roleName: 'test-role',
              },
            ],
            lastUpdated: expect.any(String),
            status: 'tainted',
          },
        },
      };
      mockedStateManager.setResource.mockReturnValue(taintedState);

      await expect(createResource(mockContext, testFunction, initialState)).rejects.toThrow(
        PartialResourceError,
      );

      try {
        await createResource(mockContext, testFunction, initialState);
      } catch (err) {
        expect(err).toBeInstanceOf(PartialResourceError);
        const partialErr = err as PartialResourceError;
        expect(partialErr.cause).toBe(createError);
        expect(partialErr.updatedState).toEqual(taintedState);
      }

      expect(mockedStateManager.setResource).toHaveBeenCalled();
      const firstCall = mockedStateManager.setResource.mock.calls[0];
      expect(firstCall[2]).toMatchObject({ status: 'tainted' });
    });

    it('creates container-only functions without a code payload (issue #239)', async () => {
      const containerFn: FunctionDomain = {
        ...testFunction,
        code: undefined,
        container: {
          image: 'registry.cn-hangzhou.aliyuncs.com/test/image:v1',
          port: 9000,
        },
      };
      const containerConfig = {
        ...mockConfig,
        runtime: 'custom-container',
        handler: '',
        customContainerConfig: {
          image: containerFn.container?.image,
          port: containerFn.container?.port,
        },
      };
      const newState = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: expect.any(Array),
            lastUpdated: expect.any(String),
          },
        },
      };
      mockedFc3Types.functionToFc3Config.mockReturnValueOnce(containerConfig);
      mockedFc3Operations.getFunction.mockResolvedValueOnce(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue(newState);

      const result = await createResource(mockContext, containerFn, initialState);

      expect(mockedFc3Types.functionToFc3Config).toHaveBeenCalledWith(containerFn);
      expect(mockedFc3Operations.createFunction).toHaveBeenCalledWith(
        expect.objectContaining(containerConfig),
        undefined,
        undefined,
      );
      expect(mockedHashUtils.computeZipContentHash).not.toHaveBeenCalled();
      expect(mockedOssOperations.getBucket).not.toHaveBeenCalled();
      expect(mockedFc3Types.extractFc3Definition).toHaveBeenCalledWith(
        expect.anything(),
        null,
        expect.any(Object),
      );
      expect(result).toEqual(newState);
    });

    it('should update trust policy for existing role on tainted resource retry', async () => {
      const taintedStateWithDependents: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
                roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
                id: 'test-app-test-service-default-fc-role',
                type: 'ALIYUN_RAM_ROLE',
                roleName: 'test-app-test-service-default-fc-role',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
            status: 'tainted',
          },
        },
      };

      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...taintedStateWithDependents };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, testFunction, taintedStateWithDependents);

      expect(mockedRamOperations.updateRoleTrustPolicy).toHaveBeenCalledWith(
        'test-app-test-service-default-fc-role',
        ['fc.aliyuncs.com'],
      );
      expect(mockedRamOperations.createRole).not.toHaveBeenCalled();
    });

    it('should propagate drift recovery error when createRole recovery fails', async () => {
      const driftRecoveryError = new Error(
        'Failed to recover from RAM role state drift for "test-role": EntityNotExist.Role',
      );
      mockedRamOperations.createRole.mockRejectedValue(driftRecoveryError);

      const taintedState = { ...initialState, _tainted: true };
      mockedStateManager.setResource.mockReturnValue(taintedState);

      await expect(createResource(mockContext, testFunction, initialState)).rejects.toThrow(
        'Failed to recover from RAM role state drift',
      );

      expect(mockedRamOperations.createRole).toHaveBeenCalled();
    });

    it('should throw error when refresh state fails', async () => {
      mockedFc3Operations.getFunction.mockResolvedValue(null);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);

      await expect(createResource(mockContext, testFunction, initialState)).rejects.toThrow(
        'Failed to refresh state for function: test-function',
      );
    });

    it('should throw PartialResourceError with tainted state when final refresh getFunction rejects', async () => {
      const refreshError = new Error('refresh failed');
      mockedFc3Operations.getFunction.mockRejectedValue(refreshError);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);

      const taintedState = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [],
            lastUpdated: expect.any(String),
            status: 'tainted',
          },
        },
      };
      mockedStateManager.setResource.mockReturnValue(taintedState);

      await expect(createResource(mockContext, testFunction, initialState)).rejects.toThrow(
        PartialResourceError,
      );

      try {
        await createResource(mockContext, testFunction, initialState);
      } catch (err) {
        expect(err).toBeInstanceOf(PartialResourceError);
        const partialErr = err as PartialResourceError;
        expect(partialErr.cause).toBe(refreshError);
        expect(partialErr.cause.message).toBe('refresh failed');
        expect(partialErr.updatedState).toEqual(taintedState);
        expect(partialErr.updatedState.resources['functions.test_fn']).toMatchObject({
          status: 'tainted',
        });
      }
    });

    it('should skip createFunction when function exists in provider during tainted recovery', async () => {
      const taintedState: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
                roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
                id: 'test-app-test-service-default-fc-role',
                type: 'ALIYUN_RAM_ROLE',
                roleName: 'test-app-test-service-default-fc-role',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
            status: 'tainted',
          },
        },
      };

      mockedStatSync.mockReturnValue({ size: 80 * 1024 * 1024 });
      mockedFc3Operations.getFunction.mockResolvedValue(mockFunctionInfo);
      const readyState = { ...taintedState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, testFunction, taintedState);

      expect(mockedOssOperations.putFile).not.toHaveBeenCalled();
      expect(mockedFc3Operations.createFunction).not.toHaveBeenCalled();
      expect(mockedFc3Operations.getFunction).toHaveBeenCalledWith('test-function');
    });

    it('should recover when createFunction times out and immediate getFunction finds the function', async () => {
      const timeoutError = Object.assign(new Error('ReadTimeout(60000)'), { code: 'ReadTimeout' });
      mockedFc3Operations.createFunction.mockRejectedValue(timeoutError);
      mockedFc3Operations.getFunction
        .mockResolvedValueOnce(mockFunctionInfo)
        .mockResolvedValueOnce(mockFunctionInfo);

      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      const result = await createResource(mockContext, testFunction, initialState);

      expect(mockedFc3Operations.createFunction).toHaveBeenCalled();
      expect(mockedLogger.warn).toHaveBeenCalledWith(
        expect.stringContaining('reconciling with provider state'),
      );
      expect(mockedLogger.info).toHaveBeenCalledWith(
        expect.stringContaining('found after create error reconciliation'),
      );
      expect(result).toEqual(readyState);
    });

    it('should recover when createFunction times out and delayed getFunction finds the function', async () => {
      const timeoutError = Object.assign(new Error('socket hang up'), { code: 'ECONNRESET' });
      mockedFc3Operations.createFunction.mockRejectedValue(timeoutError);
      mockedFc3Operations.getFunction
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(mockFunctionInfo)
        .mockResolvedValueOnce(mockFunctionInfo);

      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      const result = await createResource(mockContext, testFunction, initialState);

      expect(mockedFc3Operations.createFunction).toHaveBeenCalled();
      expect(mockedLogger.info).toHaveBeenCalledWith(
        expect.stringContaining('found after delayed reconciliation'),
      );
      expect(result).toEqual(readyState);
    });

    it('should throw PartialResourceError when timeout recovery fails on both getFunction attempts', async () => {
      const timeoutError = Object.assign(new Error('ReadTimeout(60000)'), { code: 'ReadTimeout' });
      mockedFc3Operations.createFunction.mockRejectedValue(timeoutError);
      mockedFc3Operations.getFunction.mockResolvedValue(null);

      const taintedState = { ...initialState, _tainted: true };
      mockedStateManager.setResource.mockReturnValue(taintedState);

      await expect(createResource(mockContext, testFunction, initialState)).rejects.toThrow(
        PartialResourceError,
      );
    });

    it('should throw PartialResourceError immediately for non-recoverable errors', async () => {
      const apiError = Object.assign(new Error('InternalServerError'), { code: 'InternalError' });
      mockedFc3Operations.createFunction.mockRejectedValue(apiError);

      const taintedState = { ...initialState, _tainted: true };
      mockedStateManager.setResource.mockReturnValue(taintedState);

      await expect(createResource(mockContext, testFunction, initialState)).rejects.toThrow(
        PartialResourceError,
      );

      expect(mockedFc3Operations.getFunction).not.toHaveBeenCalled();
    });

    it('should upload code to OSS and pass ossCode when package exceeds size limit', async () => {
      const largeSize = 70 * 1024 * 1024 + 1;
      mockedStatSync.mockReturnValue({ size: largeSize });
      mockedOssOperations.getBucket.mockResolvedValue(null);
      mockedFc3Operations.getFunction.mockResolvedValueOnce(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, testFunction, initialState);

      expect(mockedOssOperations.getBucket).toHaveBeenCalledWith(
        'si-bootstrap-artifacts-cn-hangzhou',
      );
      expect(mockedOssOperations.createBucket).toHaveBeenCalledWith({
        bucketName: 'si-bootstrap-artifacts-cn-hangzhou',
      });
      expect(mockedOssOperations.putFile).toHaveBeenCalledWith(
        'si-bootstrap-artifacts-cn-hangzhou',
        'fc3-code/test-function/mock-code-hash.zip',
        'test.zip',
        { multipart: true },
      );
      expect(mockedHashUtils.computeZipContentHash).toHaveBeenCalledTimes(1);
      expect(mockedFc3Operations.createFunction).toHaveBeenCalledWith(
        expect.anything(),
        'test.zip',
        expect.objectContaining({
          ossBucketName: 'si-bootstrap-artifacts-cn-hangzhou',
          ossObjectName: expect.stringMatching(/^fc3-code\/test-function\/.*\.zip$/),
        }),
      );
    });

    it('should never reconcile an OSS timeout as a successful FC3 create', async () => {
      mockedStatSync.mockReturnValue({ size: 80 * 1024 * 1024 });
      mockedOssOperations.putFile.mockRejectedValueOnce(new Error('ResponseTimeoutError'));

      await expect(createResource(mockContext, testFunction, initialState)).rejects.toThrow(
        'ResponseTimeoutError',
      );
      expect(mockedFc3Operations.getFunction).not.toHaveBeenCalled();
      expect(mockedFc3Operations.createFunction).not.toHaveBeenCalled();
      expect(mockedStateManager.setResource).not.toHaveBeenCalled();
    });

    it.each(['getBucket', 'createBucket'] as const)(
      'should protect request details when bootstrap %s fails',
      async (operation) => {
        mockedStatSync.mockReturnValue({ size: 80 * 1024 * 1024 });
        mockedOssOperations[operation].mockRejectedValueOnce(
          new Error('https://example.com/?Signature=secret'),
        );

        await expect(createResource(mockContext, testFunction, initialState)).rejects.toThrow(
          /^Could not prepare OSS bucket si-bootstrap-artifacts-cn-hangzhou (?!.*secret)/,
        );
        expect(mockedOssOperations.putFile).not.toHaveBeenCalled();
        expect(mockedFc3Operations.createFunction).not.toHaveBeenCalled();
      },
    );

    it('should skip OSS upload when package is within inline size limit', async () => {
      mockedStatSync.mockReturnValue({ size: 70 * 1024 * 1024 });
      mockedFc3Operations.getFunction.mockResolvedValueOnce(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, testFunction, initialState);

      expect(mockedOssOperations.putFile).not.toHaveBeenCalled();
      expect(mockedFc3Operations.createFunction).toHaveBeenCalledWith(
        expect.anything(),
        'test.zip',
        undefined,
      );
    });

    it('should reuse existing OSS bucket when it already exists', async () => {
      const largeSize = 80 * 1024 * 1024;
      mockedStatSync.mockReturnValue({ size: largeSize });
      mockedOssOperations.getBucket.mockResolvedValue({
        name: 'si-bootstrap-artifacts-cn-hangzhou',
      });
      mockedFc3Operations.getFunction.mockResolvedValueOnce(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, testFunction, initialState);

      expect(mockedOssOperations.getBucket).toHaveBeenCalled();
      expect(mockedOssOperations.createBucket).not.toHaveBeenCalled();
      expect(mockedOssOperations.putFile).toHaveBeenCalled();
    });

    it('should create HTTP trigger when triggers.http is configured', async () => {
      const fnWithTrigger = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
      };

      const readyState = {
        ...initialState,
        resources: { 'functions.test_fn': expect.anything() },
      };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, fnWithTrigger, initialState);

      expect(mockedFc3Operations.createTrigger).toHaveBeenCalledWith(
        'test-function',
        'http-trigger',
        'http',
        expect.objectContaining({ authType: 'anonymous', methods: expect.any(Array) }),
      );
    });

    it('should throw PartialResourceError with tainted state when createTrigger fails', async () => {
      const fnWithTrigger = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
      };

      const triggerError = new Error('Create trigger failed');
      mockedFc3Operations.createTrigger.mockRejectedValue(triggerError);

      const taintedState = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [],
            lastUpdated: expect.any(String),
            status: 'tainted',
          },
        },
      };
      mockedStateManager.setResource.mockReturnValue(taintedState);

      await expect(createResource(mockContext, fnWithTrigger, initialState)).rejects.toMatchObject({
        name: 'PartialResourceError',
        cause: { message: 'Create trigger failed' },
        updatedState: expect.objectContaining({
          resources: expect.objectContaining({
            'functions.test_fn': expect.objectContaining({ status: 'tainted' }),
          }),
        }),
      });
    });

    it('should create timer triggers with the translated aliyun cron dialect', async () => {
      const fnWithTimers = {
        ...testFunction,
        triggers: {
          timer: [
            {
              name: 'billing-run',
              cron: '0 23 3 * * *',
              payload: '{"job":"billing"}',
              enable: true,
            },
            { name: 'report-hourly', cron: '@every 1h', enable: false },
          ],
        },
      };

      const readyState = {
        ...initialState,
        resources: { 'functions.test_fn': expect.anything() },
      };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, fnWithTimers, initialState);

      // si-cron 0 23 3 * * * (03:23 UTC) → 11:23 UTC+8
      expect(mockedFc3Operations.createTrigger).toHaveBeenCalledWith(
        'test-function',
        'billing-run',
        'timer',
        expect.objectContaining({
          cronExpression: '0 23 11 * * *',
          payload: '{"job":"billing"}',
          enable: true,
        }),
        undefined,
        undefined,
      );
      expect(mockedFc3Operations.createTrigger).toHaveBeenCalledWith(
        'test-function',
        'report-hourly',
        'timer',
        expect.objectContaining({ cronExpression: '0 0 * * * *', enable: false }),
        undefined,
        undefined,
      );
    });

    it('should register timer triggers by name in state with si-cron attributes', async () => {
      const fnWithTimers = {
        ...testFunction,
        triggers: { timer: [{ name: 'billing-run', cron: '0 23 3 * * *', enable: true }] },
      };

      let capturedInstances: Array<Record<string, unknown>> = [];
      mockedStateManager.setResource.mockImplementation(
        (_state: StateFile, _logicalId: string, resourceState: ResourceState) => {
          capturedInstances = resourceState.instances as Array<Record<string, unknown>>;
          return initialState;
        },
      );

      await createResource(mockContext, fnWithTimers, initialState);

      const timerInstance = capturedInstances.find(
        (instance) => instance.type === 'ALIYUN_FC3_TIMER_TRIGGER',
      );
      expect(timerInstance).toMatchObject({
        type: 'ALIYUN_FC3_TIMER_TRIGGER',
        id: 'billing-run',
        attributes: { cron: '0 23 3 * * *', enable: true },
      });
    });

    it('should converge on live timer drift during update (extra + edited triggers)', async () => {
      // cloud reality: billing-run was edited in the console, ghost was added
      mockedFc3Operations.listTriggers.mockResolvedValue([
        {
          triggerName: 'billing-run',
          triggerType: 'timer',
          triggerConfig: { cronExpression: '0 23 12 * * *', payload: '', enable: true },
        },
        {
          triggerName: 'ghost',
          triggerType: 'timer',
          triggerConfig: { cronExpression: '0 0 * * * *', enable: true },
        },
      ]);

      const stateWithTimer: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-timer-trigger:default:test-function.billing-run',
                id: 'billing-run',
                type: 'ALIYUN_FC3_TIMER_TRIGGER',
                attributes: { cron: '0 23 3 * * *', enable: true },
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      const fnWithTimer = {
        ...testFunction,
        triggers: { timer: [{ name: 'billing-run', cron: '0 23 3 * * *', enable: true }] },
      };
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, fnWithTimer, stateWithTimer);

      // edited cron → recreate; extra trigger → removed
      expect(mockedFc3Operations.deleteTrigger).toHaveBeenCalledWith(
        'test-function',
        'billing-run',
      );
      expect(mockedFc3Operations.deleteTrigger).toHaveBeenCalledWith('test-function', 'ghost');
      expect(mockedFc3Operations.createTrigger).toHaveBeenCalledWith(
        'test-function',
        'billing-run',
        'timer',
        expect.objectContaining({ cronExpression: '0 23 11 * * *' }),
        undefined,
        undefined,
      );
    });

    it('should be idempotent when live timers match the config during update', async () => {
      mockedFc3Operations.listTriggers.mockResolvedValue([
        {
          triggerName: 'billing-run',
          triggerType: 'timer',
          triggerConfig: { cronExpression: '0 23 11 * * *', payload: '', enable: true },
        },
      ]);

      const stateWithTimer: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-timer-trigger:default:test-function.billing-run',
                id: 'billing-run',
                type: 'ALIYUN_FC3_TIMER_TRIGGER',
                attributes: { cron: '0 23 3 * * *', enable: true },
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      const fnWithTimer = {
        ...testFunction,
        triggers: { timer: [{ name: 'billing-run', cron: '0 23 3 * * *', enable: true }] },
      };
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, fnWithTimer, stateWithTimer);

      expect(mockedFc3Operations.createTrigger).not.toHaveBeenCalled();
      expect(mockedFc3Operations.deleteTrigger).not.toHaveBeenCalled();
    });

    it('should delete timer triggers before the function during delete', async () => {
      let deleteOrder: Array<string> = [];
      mockedFc3Operations.deleteTrigger.mockImplementation(
        async (_fnName: string, triggerName: string) => {
          deleteOrder = [...deleteOrder, `trigger:${triggerName}`];
        },
      );
      mockedFc3Operations.deleteFunction.mockImplementation(async () => {
        deleteOrder = [...deleteOrder, 'function'];
      });

      const stateWithTimer: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-timer-trigger:default:test-function.billing-run',
                id: 'billing-run',
                type: 'ALIYUN_FC3_TIMER_TRIGGER',
                attributes: { cron: '0 23 3 * * *', enable: true },
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };
      mockedStateManager.removeResource.mockReturnValue(initialState);

      await deleteResource(mockContext, 'test-function', 'functions.test_fn', stateWithTimer);

      expect(deleteOrder).toEqual(['trigger:billing-run', 'function']);
    });

    it('falls back to state as the baseline when the live trigger probe fails', async () => {
      mockedFc3Operations.listTriggers.mockRejectedValue(new Error('ListTriggers throttled'));

      const stateWithTimer: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-timer-trigger:default:test-function.billing-run',
                id: 'billing-run',
                type: 'ALIYUN_FC3_TIMER_TRIGGER',
                attributes: { cron: '0 23 3 * * *', enable: true },
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };
      const fnWithTimer = {
        ...testFunction,
        triggers: { timer: [{ name: 'billing-run', cron: '0 23 3 * * *', enable: true }] },
      };
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, fnWithTimer, stateWithTimer);

      // baseline from state matches desired → no churn
      expect(mockedFc3Operations.createTrigger).not.toHaveBeenCalled();
      expect(mockedFc3Operations.deleteTrigger).not.toHaveBeenCalled();
    });

    it('deletes stale state-recorded timers when the probe fails and the yml dropped them', async () => {
      mockedFc3Operations.listTriggers.mockRejectedValue(new Error('ListTriggers throttled'));

      const stateWithStaleTimer: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-timer-trigger:default:test-function.ghost',
                id: 'ghost',
                type: 'ALIYUN_FC3_TIMER_TRIGGER',
                attributes: { cron: '0 0 * * *', enable: true },
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(
        mockContext,
        { ...testFunction, triggers: { timer: [] } },
        stateWithStaleTimer,
      );

      expect(mockedFc3Operations.deleteTrigger).toHaveBeenCalledWith('test-function', 'ghost');
    });

    it('deletes recorded timers when triggers.timer is omitted entirely (state-owned removal)', async () => {
      mockedFc3Operations.listTriggers.mockRejectedValue(new Error('ListTriggers throttled'));

      const stateWithTimer: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-timer-trigger:default:test-function.billing-run',
                id: 'billing-run',
                type: 'ALIYUN_FC3_TIMER_TRIGGER',
                attributes: { cron: '0 23 3 * * *', enable: true },
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, testFunction, stateWithTimer);

      expect(mockedFc3Operations.deleteTrigger).toHaveBeenCalledWith(
        'test-function',
        'billing-run',
      );
    });

    it('warns and registers when createTrigger reports the trigger already attached', async () => {
      const stateNoTimers: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };
      // probe sees nothing, create hits a leftover trigger from an adopted fn
      mockedFc3Operations.listTriggers.mockResolvedValue([]);
      const alreadyExists = new Error('trigger already exist');
      mockedFc3Operations.createTrigger.mockRejectedValue(alreadyExists);
      mockedStateManager.setResource.mockReturnValue(initialState);

      const fnWithTimer = {
        ...testFunction,
        triggers: { timer: [{ name: 'billing-run', cron: '0 23 3 * * *', enable: true }] },
      };

      await updateResource(mockContext, fnWithTimer, stateNoTimers);

      expect(mockedLogger.warn).toHaveBeenCalled();
    });

    it('recreates the timer when the delete of the old one reports TriggerNotFound', async () => {
      mockedFc3Operations.listTriggers.mockResolvedValue([
        {
          triggerName: 'billing-run',
          triggerType: 'timer',
          triggerConfig: { cronExpression: '0 23 12 * * *', payload: '', enable: true },
        },
      ]);
      mockedFc3Operations.deleteTrigger.mockRejectedValue({ code: 'TriggerNotFound' });
      mockedFc3Operations.createTrigger.mockResolvedValue(undefined);

      const stateWithTimer: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-timer-trigger:default:test-function.billing-run',
                id: 'billing-run',
                type: 'ALIYUN_FC3_TIMER_TRIGGER',
                attributes: { cron: '0 23 3 * * *', enable: true },
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };
      const fnWithTimer = {
        ...testFunction,
        triggers: { timer: [{ name: 'billing-run', cron: '0 23 3 * * *', enable: true }] },
      };
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, fnWithTimer, stateWithTimer);

      expect(mockedFc3Operations.createTrigger).toHaveBeenCalledWith(
        'test-function',
        'billing-run',
        'timer',
        expect.anything(),
        undefined,
        undefined,
      );
    });

    it('warns and continues when deleting a timer reports TriggerNotFound during deleteResource', async () => {
      const stateWithTimer: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-timer-trigger:default:test-function.billing-run',
                id: 'billing-run',
                type: 'ALIYUN_FC3_TIMER_TRIGGER',
                attributes: { cron: '0 23 3 * * *', enable: true },
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };
      mockedFc3Operations.deleteTrigger.mockRejectedValue({ code: 'TriggerNotFound' });
      mockedFc3Operations.deleteFunction.mockResolvedValue(undefined);
      mockedStateManager.removeResource.mockReturnValue(initialState);

      await deleteResource(mockContext, 'test-function', 'functions.test_fn', stateWithTimer);

      expect(mockedFc3Operations.deleteFunction).toHaveBeenCalled();
    });

    it('should create custom domain when a binding is configured (issue #286)', async () => {
      const fnWithDomain = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
        domains: [{ domain_name: 'api.example.com', path: '/*', protocol: ['HTTPS' as const] }],
      };

      const readyState = {
        ...initialState,
        resources: { 'functions.test_fn': expect.anything() },
      };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, fnWithDomain, initialState);

      expect(mockedFc3Operations.getCustomDomain).toHaveBeenCalledWith('api.example.com');
      expect(mockedFc3Operations.createCustomDomain).toHaveBeenCalledWith(
        'api.example.com',
        'HTTPS',
        [{ path: '/*', functionName: 'test-function' }],
        undefined,
      );
    });

    it('should fetch certificate from CAS and pass certConfig when binding has certificate_id', async () => {
      const fnWithCert = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
        domains: [
          {
            domain_name: 'api.example.com',
            path: '/*',
            protocol: ['HTTPS' as const],
            certificate_id: 'cert-123',
          },
        ],
      };

      const readyState = {
        ...initialState,
        resources: { 'functions.test_fn': expect.anything() },
      };
      mockedStateManager.setResource.mockReturnValue(readyState);
      mockedCasOperations.getCertificate.mockResolvedValue({ cert: 'cert-body', key: 'key-body' });

      await createResource(mockContext, fnWithCert, initialState);

      expect(mockedCasOperations.getCertificate).toHaveBeenCalledWith('cert-123');
      expect(mockedFc3Operations.createCustomDomain).toHaveBeenCalledWith(
        'api.example.com',
        'HTTPS',
        [{ path: '/*', functionName: 'test-function' }],
        {
          certName: 'test-service-default-fc3-domain',
          certificate: 'cert-body',
          privateKey: 'key-body',
        },
      );
    });

    it('should throw CERT_REFERENCE_NOT_FOUND when certificate is missing from CAS', async () => {
      const fnWithCert = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
        domains: [
          {
            domain_name: 'api.example.com',
            path: '/*',
            protocol: ['HTTPS' as const],
            certificate_id: 'cert-missing',
          },
        ],
      };

      mockedCasOperations.getCertificate.mockResolvedValue(null);

      await expect(createResource(mockContext, fnWithCert, initialState)).rejects.toThrow(
        'Certificate reference "cert-missing" could not be resolved.',
      );
      expect(mockedFc3Operations.createCustomDomain).not.toHaveBeenCalled();
    });

    it('should adopt an existing domain whose routes already reference this stack (retry after partial failure)', async () => {
      const fnWithDomain = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
        domains: [{ domain_name: 'api.example.com', path: '/*', protocol: ['HTTPS' as const] }],
      };
      mockedFc3Operations.createCustomDomain.mockRejectedValue(
        Object.assign(new Error('domain already exists'), { code: 'DomainAlreadyExists' }),
      );
      // First read (pre-create probe) sees nothing; the post-collision
      // adoption probe finds the domain already routing to this function.
      mockedFc3Operations.getCustomDomain.mockResolvedValueOnce(null).mockResolvedValue({
        domainName: 'api.example.com',
        protocol: 'HTTPS',
        routeConfig: { routes: [{ path: '/*', functionName: 'test-function' }] },
      });
      mockedStateManager.setResource.mockReturnValue(initialState);

      // context.iac is not wired in unit tests — the adopt check falls back to
      // the function being reconciled itself.
      await createResource(mockContext, fnWithDomain, initialState);

      expect(mockedFc3Operations.createCustomDomain).toHaveBeenCalledTimes(1);
      expect(mockedFc3Operations.updateCustomDomain).not.toHaveBeenCalled();
    });

    it('should reject a foreign domain that no stack function routes claim', async () => {
      const fnWithDomain = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
        domains: [{ domain_name: 'api.example.com', path: '/*', protocol: ['HTTPS' as const] }],
      };
      mockedFc3Operations.createCustomDomain.mockRejectedValue(
        Object.assign(new Error('domain already exists'), { code: 'DomainAlreadyExists' }),
      );
      mockedFc3Operations.getCustomDomain.mockResolvedValueOnce(null).mockResolvedValue({
        domainName: 'api.example.com',
        protocol: 'HTTPS',
        routeConfig: { routes: [{ path: '/*', functionName: 'someone-else' }] },
      });

      await expect(createResource(mockContext, fnWithDomain, initialState)).rejects.toThrow(
        'already exists but is not managed by this stack',
      );
    });

    it('should accept inline PEM directly without hitting CAS (issue #286)', async () => {
      const fnWithInlinePem = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
        domains: [
          {
            domain_name: 'api.example.com',
            path: '/*',
            protocol: ['HTTPS' as const],
            certificate_body: '-----BEGIN CERTIFICATE-----CERT',
            certificate_private_key: '-----BEGIN PRIVATE KEY-----KEY',
          },
        ],
      };
      mockedStateManager.setResource.mockReturnValue(initialState);

      await createResource(mockContext, fnWithInlinePem, initialState);

      expect(mockedCasOperations.getCertificate).not.toHaveBeenCalled();
      expect(mockedFc3Operations.createCustomDomain).toHaveBeenCalledWith(
        'api.example.com',
        'HTTPS',
        [{ path: '/*', functionName: 'test-function' }],
        {
          certName: 'test-service-default-fc3-domain',
          certificate: '-----BEGIN CERTIFICATE-----CERT',
          privateKey: '-----BEGIN PRIVATE KEY-----KEY',
        },
      );
    });

    it('propagates non-collision create errors untouched', async () => {
      const fnWithDomain = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
        domains: [{ domain_name: 'api.example.com', path: '/*', protocol: ['HTTPS' as const] }],
      };
      const forbidden = Object.assign(new Error('Forbidden'), { code: 'Forbidden' });
      mockedFc3Operations.createCustomDomain.mockRejectedValue(forbidden);

      await expect(createResource(mockContext, fnWithDomain, initialState)).rejects.toThrow(
        'Forbidden',
      );
      expect(mockedFc3Operations.updateCustomDomain).not.toHaveBeenCalled();
    });

    it('does not rewrite the domain when live routes already exclude this function', async () => {
      const fnWithoutDomains = { ...testFunction };
      const state: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: mockContext.region,
            definition: mockDefinition,
            instances: [
              {
                type: 'ALIYUN_FC3_CUSTOM_DOMAIN',
                sid: 'domain',
                id: 'api.example.com',
                paths: ['/*'],
                attributes: { protocol: 'HTTPS' },
              },
            ],
            lastUpdated: '2026-01-01T00:00:00Z',
          },
        },
      };
      // Live domain already has no route for this function — release is a no-op.
      mockedFc3Operations.getCustomDomain.mockResolvedValue({
        domainName: 'api.example.com',
        protocol: 'HTTPS',
        routeConfig: { routes: [{ path: '/other/*', functionName: 'fn_other' }] },
      });
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, fnWithoutDomains, state);

      expect(mockedFc3Operations.updateCustomDomain).not.toHaveBeenCalled();
      expect(mockedFc3Operations.deleteCustomDomain).not.toHaveBeenCalled();
    });

    it('should stamp the ownership tag into the create config', async () => {
      mockedFc3Operations.getFunction.mockResolvedValueOnce(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, testFunction, initialState);

      expect(mockedFc3Operations.createFunction).toHaveBeenCalledWith(
        expect.objectContaining({
          tags: [
            { key: 'si-owned-by', value: 'test-app-test-service:functions.test_fn@cn-hangzhou' },
          ],
        }),
        'test.zip',
        undefined,
      );
    });

    it('should idempotently adopt an existing function that carries our ownership tag', async () => {
      const existsError = Object.assign(
        new Error('function test-function already exists in service default'),
        { code: 'FunctionAlreadyExists' },
      );
      mockedFc3Operations.createFunction.mockRejectedValue(existsError);
      // Probe (collision path) and final refresh both return the tagged function
      mockedFc3Operations.getFunction.mockResolvedValue({
        ...mockFunctionInfo,
        tags: [{ Key: 'si-owned-by', Value: 'test-app-test-service:functions.test_fn' }],
      });
      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      const result = await createResource(mockContext, testFunction, initialState);

      // createFunction was attempted once (rejected with collision), then adopted
      // — no re-create, flow continues to refresh state.
      expect(mockedFc3Operations.createFunction).toHaveBeenCalledTimes(1);
      expect(mockedFc3Operations.getFunction).toHaveBeenCalled();
      expect(result).toEqual(readyState);
    });

    it('should reject adoption when existing function lacks our ownership tag', async () => {
      const existsError = Object.assign(
        new Error('function test-function already exists in service default'),
        { code: 'FunctionAlreadyExists' },
      );
      mockedFc3Operations.createFunction.mockRejectedValue(existsError);
      mockedFc3Operations.getFunction.mockResolvedValue({
        ...mockFunctionInfo,
        tags: [{ Key: 'other-project-tag', Value: 'someone-else' }],
      });
      const taintedState = { ...initialState, _tainted: true };
      mockedStateManager.setResource.mockReturnValue(taintedState);

      await expect(createResource(mockContext, testFunction, initialState)).rejects.toMatchObject({
        name: 'PartialResourceError',
        cause: { message: expect.stringContaining('not owned by this stack') },
      });
    });
  });

  describe('readResource', () => {
    it('should read resource from provider', async () => {
      mockedFc3Operations.getFunction.mockResolvedValue(mockFunctionInfo);

      const result = await readResource(mockContext, 'test-function');

      expect(mockedFc3Operations.getFunction).toHaveBeenCalledWith('test-function');
      expect(result).toEqual(mockFunctionInfo);
    });

    it('should return null if function not found', async () => {
      mockedFc3Operations.getFunction.mockResolvedValue(null);

      const result = await readResource(mockContext, 'nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('updateResource', () => {
    it.each(['logs', 'security group', 'NAS'] as const)(
      'propagates failed %s repairs without saving completed state',
      async (dimension) => {
        const network = {
          vpc_id: 'vpc-123',
          subnet_ids: ['vsw-123'],
          security_group: { name: 'app-sg', ingress: [], egress: [] },
        };
        const fn: FunctionDomain = {
          ...testFunction,
          ...(dimension === 'logs' ? { log: true } : { network }),
          ...(dimension === 'NAS'
            ? {
                storage: {
                  nas: [
                    {
                      storage_class: NasStorageClassEnum.STANDARD_CAPACITY,
                      mount_path: '/mnt/data',
                    },
                  ],
                },
              }
            : {}),
        };
        const dependent = {
          logs: { type: 'ALIYUN_SLS_LOGSTORE', id: 'project/topic' },
          'security group': { type: 'ALIYUN_ECS_SECURITY_GROUP', id: 'sg-1' },
          NAS: { type: 'ALIYUN_NAS_FILE_SYSTEM', id: 'fs-1' },
        }[dimension];
        const state: StateFile = {
          ...initialState,
          resources: {
            'functions.test_fn': {
              mode: 'managed',
              region: mockContext.region,
              definition: mockDefinition,
              instances: [{ ...dependent, sid: 'dependent' }],
              lastUpdated: '2026-01-01T00:00:00Z',
            },
          },
        };
        const error = new Error('repair failed');
        const read = {
          logs: mockedSlsOperations.getLogstore,
          'security group': mockedEcsOperations.getSecurityGroupRules,
          NAS: mockedNasOperations.listMountTargets,
        }[dimension];
        read.mockRejectedValueOnce(error);

        await expect(updateResource(mockContext, fn, state, { force: true })).rejects.toBe(error);
        expect(mockedStateManager.setResource).not.toHaveBeenCalled();
      },
    );

    it.each([false, true])(
      'reconciles an existing HTTP trigger only when repair is requested (repair %s)',
      async (repairHttp) => {
        const fn: FunctionDomain = { ...testFunction, triggers: { http: { auth_type: 'public' } } };
        const attributes = {
          authType: 'anonymous',
          methods: ['GET', 'POST', 'PUT', 'DELETE', 'HEAD', 'PATCH'],
        };
        const state: StateFile = {
          ...initialState,
          resources: {
            'functions.test_fn': {
              mode: 'managed',
              region: mockContext.region,
              definition: { ...mockDefinition, http: fn.triggers!.http },
              instances: [
                { type: 'ALIYUN_FC3_HTTP_TRIGGER', sid: 'http', id: 'http-trigger', attributes },
              ],
              lastUpdated: '2026-01-01T00:00:00Z',
            },
          },
        };

        await updateResource(mockContext, fn, state, { repairHttp });

        expect(mockedFc3Operations.createTrigger).toHaveBeenCalledTimes(repairHttp ? 1 : 0);
        expect(mockedFc3Operations.deleteTrigger).toHaveBeenCalledTimes(repairHttp ? 1 : 0);
      },
    );

    it.each([false, true])(
      'redeploys the certificate only when repair is requested (repair %s)',
      async (repairDomain) => {
        const fn: FunctionDomain = {
          ...testFunction,
          triggers: { http: { auth_type: 'public' as const } },
          domains: [
            {
              domain_name: 'api.example.com',
              path: '/*',
              protocol: ['HTTP' as const],
              certificate_id: 'cert-123',
            },
          ],
        };
        // Stored hash matches the reference hash of cert-123 — content unchanged.
        const storedHash = createHash('sha256').update('ref:cert-123').digest('hex');
        const state: StateFile = {
          ...initialState,
          resources: {
            'functions.test_fn': {
              mode: 'managed',
              region: mockContext.region,
              definition: {
                ...mockDefinition,
                domains: [
                  {
                    domain_name: 'api.example.com',
                    path: '/*',
                    certificate_id: 'cert-123',
                    certificate_body: null,
                    certificate_private_key: null,
                    certificate_hash: storedHash,
                    protocol: ['HTTP'],
                  },
                ],
              },
              instances: [
                {
                  type: 'ALIYUN_FC3_CUSTOM_DOMAIN',
                  sid: 'domain',
                  id: 'api.example.com',
                  paths: ['/*'],
                  attributes: { protocol: 'HTTP', certificate_id: 'cert-123' },
                },
              ],
              lastUpdated: '2026-01-01T00:00:00Z',
            },
          },
        };
        mockedFc3Operations.getCustomDomain.mockResolvedValue({
          domainName: 'api.example.com',
          protocol: 'HTTP',
          routeConfig: { routes: [{ path: '/*', functionName: 'test-function' }] },
        });

        await updateResource(mockContext, fn, state, { repairDomain });

        expect(mockedFc3Operations.createCustomDomain).not.toHaveBeenCalled();
        expect(mockedFc3Operations.deleteCustomDomain).not.toHaveBeenCalled();
        expect(mockedCasOperations.getCertificate).toHaveBeenCalledTimes(repairDomain ? 1 : 0);
        expect(mockedFc3Operations.updateCustomDomain).toHaveBeenCalledTimes(repairDomain ? 1 : 0);
      },
    );

    it('converges drifted live routes via UpdateCustomDomain (issue #286)', async () => {
      const fn: FunctionDomain = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
        domains: [{ domain_name: 'api.example.com', path: '/api/*', protocol: ['HTTPS' as const] }],
      };
      const state: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: mockContext.region,
            definition: mockDefinition,
            instances: [
              {
                type: 'ALIYUN_FC3_CUSTOM_DOMAIN',
                sid: 'domain',
                id: 'api.example.com',
                paths: ['/*'],
                attributes: { protocol: 'HTTPS' },
              },
            ],
            lastUpdated: '2026-01-01T00:00:00Z',
          },
        },
      };
      // Console drift: live route still maps /* while the desired path is /api/*.
      mockedFc3Operations.getCustomDomain.mockResolvedValue({
        domainName: 'api.example.com',
        protocol: 'HTTPS',
        routeConfig: { routes: [{ path: '/*', functionName: 'test-function' }] },
      });

      await updateResource(mockContext, fn, state);

      expect(mockedFc3Operations.createCustomDomain).not.toHaveBeenCalled();
      expect(mockedFc3Operations.updateCustomDomain).toHaveBeenCalledWith('api.example.com', {
        protocol: 'HTTPS',
        routes: [{ path: '/api/*', functionName: 'test-function' }],
        certConfig: undefined,
      });
    });

    it('preserves other functions routes while converging shared domains (issue #286)', async () => {
      const fn: FunctionDomain = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
        domains: [{ domain_name: 'api.example.com', path: '/api/*', protocol: ['HTTPS' as const] }],
      };
      const state: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: mockContext.region,
            definition: mockDefinition,
            instances: [
              {
                type: 'ALIYUN_FC3_CUSTOM_DOMAIN',
                sid: 'domain',
                id: 'api.example.com',
                paths: ['/api/*'],
                attributes: { protocol: 'HTTPS' },
              },
            ],
            lastUpdated: '2026-01-01T00:00:00Z',
          },
        },
      };
      mockedFc3Operations.getCustomDomain.mockResolvedValue({
        domainName: 'api.example.com',
        protocol: 'HTTPS',
        routeConfig: {
          routes: [
            { path: '/admin/*', functionName: 'fn_admin' },
            { path: '/api/*', functionName: 'test-function' },
          ],
        },
      });

      await updateResource(mockContext, fn, state);

      expect(mockedFc3Operations.updateCustomDomain).not.toHaveBeenCalled();
    });

    it('releases removed bindings: strips own routes, deletes the domain when it was the last binding', async () => {
      const fn: FunctionDomain = { ...testFunction };
      const state: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: mockContext.region,
            definition: mockDefinition,
            instances: [
              {
                type: 'ALIYUN_FC3_CUSTOM_DOMAIN',
                sid: 'domain',
                id: 'api.example.com',
                paths: ['/*'],
                attributes: { protocol: 'HTTPS' },
              },
            ],
            lastUpdated: '2026-01-01T00:00:00Z',
          },
        },
      };
      mockedFc3Operations.getCustomDomain.mockResolvedValue({
        domainName: 'api.example.com',
        protocol: 'HTTPS',
        routeConfig: { routes: [{ path: '/*', functionName: 'test-function' }] },
      });

      await updateResource(mockContext, fn, state);

      expect(mockedFc3Operations.deleteCustomDomain).toHaveBeenCalledWith('api.example.com');
    });

    it('keeps the shared domain alive when another function still holds routes', async () => {
      const fn: FunctionDomain = { ...testFunction };
      const state: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: mockContext.region,
            definition: mockDefinition,
            instances: [
              {
                type: 'ALIYUN_FC3_CUSTOM_DOMAIN',
                sid: 'domain',
                id: 'api.example.com',
                paths: ['/api/*'],
                attributes: { protocol: 'HTTPS' },
              },
            ],
            lastUpdated: '2026-01-01T00:00:00Z',
          },
        },
      };
      mockedFc3Operations.getCustomDomain.mockResolvedValue({
        domainName: 'api.example.com',
        protocol: 'HTTPS',
        routeConfig: {
          routes: [
            { path: '/api/*', functionName: 'test-function' },
            { path: '/admin/*', functionName: 'fn_admin' },
          ],
        },
      });

      await updateResource(mockContext, fn, state);

      expect(mockedFc3Operations.deleteCustomDomain).not.toHaveBeenCalled();
      expect(mockedFc3Operations.updateCustomDomain).toHaveBeenCalledWith('api.example.com', {
        routes: [{ path: '/admin/*', functionName: 'fn_admin' }],
      });
    });

    it('should update resource and refresh state from provider', async () => {
      const newState = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: expect.any(Array),
            lastUpdated: expect.any(String),
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue(newState);

      const result = await updateResource(mockContext, testFunction, initialState);

      expect(mockedFc3Types.functionToFc3Config).toHaveBeenCalledWith(testFunction);
      expect(mockedFc3Operations.updateFunctionConfiguration).toHaveBeenCalledWith(
        expect.objectContaining({
          ...mockConfig,
          role: 'acs:ram::123456789012:role/test-role',
        }),
      );
      expect(mockedFc3Operations.updateFunctionCode).toHaveBeenCalledWith(
        'test-function',
        'test.zip',
        undefined,
      );
      expect(mockedFc3Operations.getFunction).toHaveBeenCalledWith('test-function');
      expect(mockedHashUtils.computeZipContentHash).toHaveBeenCalledWith('test.zip');
      expect(mockedFc3Types.extractFc3Definition).toHaveBeenCalledWith(
        expect.objectContaining({
          ...mockConfig,
          role: 'acs:ram::123456789012:role/test-role',
        }),
        'mock-code-hash',
        expect.any(Object),
      );
      expect(result).toEqual(newState);
    });

    it('updates container-only functions without touching code (issue #239)', async () => {
      const containerFn: FunctionDomain = {
        ...testFunction,
        code: undefined,
        container: {
          image: 'registry.cn-hangzhou.aliyuncs.com/test/image:v1',
          port: 9000,
        },
      };
      const containerConfig = {
        ...mockConfig,
        runtime: 'custom-container',
        handler: '',
        customContainerConfig: {
          image: containerFn.container?.image,
          port: containerFn.container?.port,
        },
      };
      const newState = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: expect.any(Array),
            lastUpdated: expect.any(String),
          },
        },
      };
      mockedFc3Types.functionToFc3Config.mockReturnValueOnce(containerConfig);
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue(newState);

      const result = await updateResource(mockContext, containerFn, initialState);

      expect(mockedFc3Operations.updateFunctionConfiguration).toHaveBeenCalledWith(
        expect.objectContaining(containerConfig),
      );
      expect(mockedFc3Operations.updateFunctionCode).not.toHaveBeenCalled();
      expect(mockedHashUtils.computeZipContentHash).not.toHaveBeenCalled();
      expect(mockedOssOperations.getBucket).not.toHaveBeenCalled();
      expect(result).toEqual(newState);
    });

    it('reconciles drifted nested log resources on force (issue #234 M1)', async () => {
      const forceOptions = { force: true };
      const logFn: FunctionDomain = { ...testFunction, log: true };
      const stateWithSls = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              { sid: 's-fn', id: 'test-function', functionName: 'test-function' },
              {
                sid: 's-sls',
                id: 'test-project/test-function-fn-logs',
                type: 'ALIYUN_SLS_LOGSTORE',
              },
            ],
            lastUpdated: new Date().toISOString(),
          },
        },
      };

      mockedSlsOperations.getLogstore.mockResolvedValue({ ttl: 999, shardCount: 2 });
      mockedSlsOperations.updateLogstore.mockResolvedValue(undefined);
      mockedSlsOperations.getIndex.mockResolvedValue(null);
      mockedSlsOperations.createIndex.mockResolvedValue({});
      mockedFc3Types.functionToFc3Config.mockReturnValue(mockConfig);
      mockedFc3Types.extractFc3Definition.mockReturnValue(mockDefinition);
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue(stateWithSls as unknown as StateFile);

      const result = await updateResource(
        mockContext,
        logFn,
        stateWithSls as StateFile,
        forceOptions,
      );

      expect(mockedSlsOperations.updateLogstore).toHaveBeenCalledWith(
        'test-project',
        'test-function-fn-logs',
        30,
        2,
      );
      expect(mockedSlsOperations.createIndex).toHaveBeenCalledWith(
        'test-project',
        'test-function-fn-logs',
      );
      expect(result).toEqual(stateWithSls as unknown as StateFile);
    });

    it('reconciles drifted SG rules on force (issue #234 M2)', async () => {
      const networkFn: FunctionDomain = {
        ...testFunction,
        network: {
          vpc_id: 'vpc-123',
          subnet_ids: ['vsw-123'],
          security_group: { name: 'app-sg', ingress: ['tcp:0.0.0.0/0:8080'], egress: [] },
        },
      };
      const stateWithSg = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              { sid: 's-fn', id: 'test-function', functionName: 'test-function' },
              { sid: 's-sg', id: 'sg-resolved', type: 'ALIYUN_ECS_SECURITY_GROUP' },
            ],
            lastUpdated: new Date().toISOString(),
          },
        },
      };

      mockedEcsOperations.getSecurityGroupRules.mockResolvedValue({
        ingressRules: [
          { ipProtocol: 'TCP', portRange: '8080/8080', sourceCidrIp: '0.0.0.0/0' },
          { ipProtocol: 'TCP', portRange: '22/22', sourceCidrIp: '10.0.0.0/8' },
        ],
        egressRules: [],
      });

      await updateResource(mockContext, networkFn, stateWithSg as StateFile, { force: true });

      expect(mockedEcsOperations.revokeSecurityGroupRules).toHaveBeenCalledWith(
        'sg-resolved',
        'ingress',
        [expect.objectContaining({ cidr: '10.0.0.0/8' })],
      );
      expect(mockedEcsOperations.authorizeSecurityGroupRules).not.toHaveBeenCalled();
    });

    it('recreates deleted NAS mount targets on force (issue #234 M4)', async () => {
      const nasFn: FunctionDomain = {
        ...testFunction,
        network: {
          vpc_id: 'vpc-123',
          subnet_ids: ['vsw-123'],
          security_group: { name: 'app-sg', ingress: [], egress: [] },
        },
        storage: {
          nas: [{ storage_class: 'STANDARD_CAPACITY' as never, mount_path: '/mnt/data' }],
        },
      };
      const stateWithNas = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              { sid: 's-fn', id: 'test-function', functionName: 'test-function' },
              { sid: 's-fs', id: 'fs-1', type: 'ALIYUN_NAS_FILE_SYSTEM' },
            ],
            lastUpdated: new Date().toISOString(),
          },
        },
      };

      mockedNasOperations.listMountTargets.mockResolvedValue([]);
      mockedNasOperations.createMountTarget.mockResolvedValue({
        mountTargetDomain: 'mt-domain',
        status: 'Active',
      });

      await updateResource(mockContext, nasFn, stateWithNas as StateFile, { force: true });

      expect(mockedNasOperations.createMountTarget).toHaveBeenCalledWith(
        'fs-1',
        'test-function-default-nas-access-mnt-data',
        'vpc-123',
        'vsw-123',
      );
    });

    it('skips nested log reconcile without force (issue #234 M1)', async () => {
      const logFn: FunctionDomain = { ...testFunction, log: true };
      const stateWithSls = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              { sid: 's-fn', id: 'test-function', functionName: 'test-function' },
              {
                sid: 's-sls',
                id: 'test-project/test-function-fn-logs',
                type: 'ALIYUN_SLS_LOGSTORE',
              },
            ],
            lastUpdated: new Date().toISOString(),
          },
        },
      };

      mockedSlsOperations.getLogstore.mockResolvedValue({ ttl: 999, shardCount: 2 });
      mockedFc3Types.functionToFc3Config.mockReturnValue(mockConfig);
      mockedFc3Types.extractFc3Definition.mockReturnValue(mockDefinition);
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue(stateWithSls as unknown as StateFile);

      await updateResource(mockContext, logFn, stateWithSls as StateFile);

      expect(mockedSlsOperations.updateLogstore).not.toHaveBeenCalled();
    });

    it('should propagate errors from updateFc3FunctionConfiguration', async () => {
      const error = new Error('Update config failed');
      mockedFc3Operations.updateFunctionConfiguration.mockRejectedValue(error);

      await expect(updateResource(mockContext, testFunction, initialState)).rejects.toThrow(
        'Update config failed',
      );
    });

    it('should propagate errors from updateFc3FunctionCode', async () => {
      const error = new Error('Update code failed');
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockRejectedValue(error);

      await expect(updateResource(mockContext, testFunction, initialState)).rejects.toThrow(
        'Update code failed',
      );
    });

    it('should throw error when refresh state fails', async () => {
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedFc3Operations.getFunction.mockResolvedValue(null);

      await expect(updateResource(mockContext, testFunction, initialState)).rejects.toThrow(
        'Failed to refresh state for function: test-function',
      );
    });

    it('should upload code to OSS during update when package exceeds size limit', async () => {
      const largeSize = 80 * 1024 * 1024;
      mockedStatSync.mockReturnValue({ size: largeSize });
      mockedOssOperations.getBucket.mockResolvedValue(null);
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...initialState, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, testFunction, initialState);

      expect(mockedOssOperations.putFile).toHaveBeenCalledWith(
        'si-bootstrap-artifacts-cn-hangzhou',
        'fc3-code/test-function/mock-code-hash.zip',
        'test.zip',
        { multipart: true },
      );
      expect(mockedHashUtils.computeZipContentHash).toHaveBeenCalledTimes(1);
      expect(mockedFc3Operations.updateFunctionCode).toHaveBeenCalledWith(
        'test-function',
        'test.zip',
        expect.objectContaining({
          ossBucketName: 'si-bootstrap-artifacts-cn-hangzhou',
          ossObjectName: expect.stringMatching(/^fc3-code\/test-function\/.*\.zip$/),
        }),
      );
    });

    it('should stop before updating FC3 or saving a new hash when multipart upload fails', async () => {
      mockedStatSync.mockReturnValue({ size: 80 * 1024 * 1024 });
      mockedOssOperations.putFile.mockRejectedValueOnce(new Error('Upload failed'));

      await expect(updateResource(mockContext, testFunction, initialState)).rejects.toThrow(
        'Upload failed',
      );
      expect(mockedFc3Operations.updateFunctionConfiguration).not.toHaveBeenCalled();
      expect(mockedFc3Operations.updateFunctionCode).not.toHaveBeenCalled();
      expect(mockedStateManager.setResource).not.toHaveBeenCalled();
    });

    it('should skip OSS upload during update when package is within inline size limit', async () => {
      mockedStatSync.mockReturnValue({ size: 50 * 1024 * 1024 });
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...initialState, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, testFunction, initialState);

      expect(mockedOssOperations.putFile).not.toHaveBeenCalled();
      expect(mockedFc3Operations.updateFunctionCode).toHaveBeenCalledWith(
        'test-function',
        'test.zip',
        undefined,
      );
    });

    it('should update trust policy for existing role when function has API Gateway trigger', async () => {
      const stateWithRamRole: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
                roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
                id: 'test-app-test-service-default-fc-role',
                type: 'ALIYUN_RAM_ROLE',
              },
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      const contextWithApigw: Context = {
        ...mockContext,
        iac: {
          version: '0.0.1',
          app: 'test-app',
          provider: {
            name: ProviderEnum.ALIYUN,
            region: 'cn-hangzhou',
          },
          service: 'test-service',
          events: [
            {
              key: 'api_gateway',
              name: 'test-api',
              type: 'API_GATEWAY',
              triggers: [
                {
                  method: 'GET',
                  path: '/api/test',
                  backend: '${functions.test_fn}',
                },
              ],
            },
          ],
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...stateWithRamRole, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(contextWithApigw, testFunction, stateWithRamRole);

      expect(mockedRamOperations.updateRoleTrustPolicy).toHaveBeenCalledWith(
        'test-app-test-service-default-fc-role',
        ['fc.aliyuncs.com', 'apigateway.aliyuncs.com'],
      );
      expect(mockedRamOperations.createRole).not.toHaveBeenCalled();
    });

    it('should update trust policy with FC-only services when function has no API Gateway trigger', async () => {
      const stateWithRamRole: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
                roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
                id: 'test-app-test-service-default-fc-role',
                type: 'ALIYUN_RAM_ROLE',
              },
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...stateWithRamRole, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, testFunction, stateWithRamRole);

      expect(mockedRamOperations.updateRoleTrustPolicy).toHaveBeenCalledWith(
        'test-app-test-service-default-fc-role',
        ['fc.aliyuncs.com'],
      );
    });

    it('unions trust and baseline across functions sharing a legacy role (issue #229 review)', async () => {
      const peerFunction: FunctionDomain = {
        ...testFunction,
        key: 'other_fn',
        name: 'other-function',
        network: {
          vpc_id: 'vpc-123',
          subnet_ids: ['subnet-1', 'subnet-2'],
          security_group: { name: 'sg-1', ingress: [], egress: [] },
        },
        iam: {
          role: {
            statements: [{ effect: 'Allow' as const, action: ['kafka:GetTopic'], resource: ['*'] }],
          },
        },
      };
      const contextWithPeer: Context = {
        ...mockContext,
        iac: {
          version: '0.0.1',
          app: 'test-app',
          provider: {
            name: ProviderEnum.ALIYUN,
            region: 'cn-hangzhou',
          },
          service: 'test-service',
          functions: [testFunction, peerFunction],
          events: [
            {
              key: 'api_gateway',
              name: 'test-api',
              type: 'API_GATEWAY',
              triggers: [
                {
                  method: 'GET',
                  path: '/api/test',
                  backend: '${functions.other_fn}',
                },
              ],
            },
          ],
        },
      };

      const legacyRoleInstance = {
        sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
        roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
        id: 'test-app-test-service-default-fc-role',
        type: 'ALIYUN_RAM_ROLE',
      };
      const sharedRoleState: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              legacyRoleInstance,
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
          'functions.other_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [legacyRoleInstance],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...sharedRoleState, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(contextWithPeer, testFunction, sharedRoleState);

      expect(mockedRamOperations.updateRoleTrustPolicy).toHaveBeenCalledWith(
        'test-app-test-service-default-fc-role',
        ['fc.aliyuncs.com', 'apigateway.aliyuncs.com'],
      );

      const policyDocumentCall = mockedRamOperations.updateExecutionPolicyDocument.mock.calls[0];
      const policyDocument = JSON.parse(policyDocumentCall[1]) as {
        Statement: Array<{ Action: string[] }>;
      };
      const actions = policyDocument.Statement.flatMap((statement) => statement.Action);
      expect(actions).toContain('ecs:CreateNetworkInterface');
      expect(actions).toContain('kafka:GetTopic');
      expect(actions).not.toContain('nas:*');
    });

    it('attaches managed policies when a new function joins an existing legacy role', async () => {
      const stateWithLegacyRole: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
                roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
                id: 'test-app-test-service-default-fc-role',
                type: 'ALIYUN_RAM_ROLE',
              },
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };
      const fnWithManagedPolicies: FunctionDomain = {
        ...testFunction,
        iam: {
          role: {
            managed_policies: ['AliyunOSSFullAccess'],
          },
        },
      };

      mockedFc3Operations.createFunction.mockResolvedValue({
        body: { functionName: 'test-function', functionArn: 'arn:test' },
      });
      const newState = { ...stateWithLegacyRole, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await createResource(mockContext, fnWithManagedPolicies, stateWithLegacyRole);

      expect(mockedRamOperations.attachManagedPolicies).toHaveBeenCalledWith(
        'test-app-test-service-default-fc-role',
        ['AliyunOSSFullAccess'],
      );
    });

    it('should add apigateway trust when a bare backend equals the function deployed name (issue #227)', async () => {
      const stateWithRamRole: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
                roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
                id: 'test-app-test-service-default-fc-role',
                type: 'ALIYUN_RAM_ROLE',
              },
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      const contextWithBareNameBackend: Context = {
        ...mockContext,
        iac: {
          version: '0.0.1',
          app: 'test-app',
          provider: {
            name: ProviderEnum.ALIYUN,
            region: 'cn-hangzhou',
          },
          service: 'test-service',
          events: [
            {
              key: 'api_gateway',
              name: 'test-api',
              type: 'API_GATEWAY',
              triggers: [
                {
                  method: 'GET',
                  path: '/api/test',
                  backend: 'test-function',
                },
              ],
            },
          ],
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...stateWithRamRole, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(contextWithBareNameBackend, testFunction, stateWithRamRole);

      expect(mockedRamOperations.updateRoleTrustPolicy).toHaveBeenCalledWith(
        'test-app-test-service-default-fc-role',
        ['fc.aliyuncs.com', 'apigateway.aliyuncs.com'],
      );
    });

    it('should add apigateway trust for an external bare backend (gateway assumes the managed role, issue #227)', async () => {
      const stateWithRamRole: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
                roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
                id: 'test-app-test-service-default-fc-role',
                type: 'ALIYUN_RAM_ROLE',
              },
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      const contextWithExternalBackend: Context = {
        ...mockContext,
        iac: {
          version: '0.0.1',
          app: 'test-app',
          provider: {
            name: ProviderEnum.ALIYUN,
            region: 'cn-hangzhou',
          },
          service: 'test-service',
          events: [
            {
              key: 'api_gateway',
              name: 'test-api',
              type: 'API_GATEWAY',
              triggers: [
                {
                  method: 'GET',
                  path: '/api/test',
                  backend: 'external-deployed-fn',
                },
              ],
            },
          ],
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...stateWithRamRole, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(contextWithExternalBackend, testFunction, stateWithRamRole);

      expect(mockedRamOperations.updateRoleTrustPolicy).toHaveBeenCalledWith(
        'test-app-test-service-default-fc-role',
        ['fc.aliyuncs.com', 'apigateway.aliyuncs.com'],
      );
    });

    it('should create HTTP trigger and custom domain when added during update', async () => {
      const fnWithTriggerAndDomain = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
        domains: [{ domain_name: 'api.example.com', path: '/*', protocol: ['HTTPS' as const] }],
      };

      const stateWithoutLifecycle: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedFc3Operations.createTrigger.mockResolvedValue(undefined);
      mockedFc3Operations.createCustomDomain.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, fnWithTriggerAndDomain, stateWithoutLifecycle);

      expect(mockedFc3Operations.createTrigger).toHaveBeenCalledWith(
        'test-function',
        'http-trigger',
        'http',
        expect.objectContaining({ authType: 'anonymous' }),
      );
      expect(mockedFc3Operations.createCustomDomain).toHaveBeenCalledWith(
        'api.example.com',
        'HTTPS',
        [{ path: '/*', functionName: 'test-function' }],
        undefined,
      );
    });

    it('releases recorded domain routes and deletes the trigger when removed from config', async () => {
      const fnWithoutLifecycle = { ...testFunction };

      const stateWithLifecycle: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-http-trigger:default:test-function',
                id: 'http-trigger',
                type: 'ALIYUN_FC3_HTTP_TRIGGER',
              },
              {
                sid: 'si:aliyun:fc3-custom-domain:default:api.example.com',
                id: 'api.example.com',
                type: 'ALIYUN_FC3_CUSTOM_DOMAIN',
                paths: ['/*'],
                attributes: { protocol: 'HTTPS' },
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedFc3Operations.deleteTrigger.mockResolvedValue(undefined);
      mockedFc3Operations.getCustomDomain.mockResolvedValue({
        domainName: 'api.example.com',
        protocol: 'HTTPS',
        routeConfig: { routes: [{ path: '/*', functionName: 'test-function' }] },
      });
      mockedFc3Operations.deleteCustomDomain.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, fnWithoutLifecycle, stateWithLifecycle);

      expect(mockedFc3Operations.deleteTrigger).toHaveBeenCalledWith(
        'test-function',
        'http-trigger',
      );
      expect(mockedFc3Operations.deleteCustomDomain).toHaveBeenCalledWith('api.example.com');
    });

    it('ignores TriggerNotFound when deleting a removed HTTP trigger during update', async () => {
      const fnWithoutLifecycle = { ...testFunction };

      const stateWithTrigger: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-http-trigger:default:test-function',
                id: 'http-trigger',
                type: 'ALIYUN_FC3_HTTP_TRIGGER',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedFc3Operations.deleteTrigger.mockRejectedValue({ code: 'TriggerNotFound' });
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, fnWithoutLifecycle, stateWithTrigger);

      expect(mockedFc3Operations.deleteTrigger).toHaveBeenCalled();
      expect(mockedLogger.warn).toHaveBeenCalled();
    });

    it('rethrows unexpected errors when deleting a removed HTTP trigger during update', async () => {
      const fnWithoutLifecycle = { ...testFunction };

      const stateWithTrigger: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-http-trigger:default:test-function',
                id: 'http-trigger',
                type: 'ALIYUN_FC3_HTTP_TRIGGER',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedFc3Operations.deleteTrigger.mockRejectedValue(
        Object.assign(new Error('Forbidden'), { code: 'Forbidden' }),
      );

      await expect(
        updateResource(mockContext, fnWithoutLifecycle, stateWithTrigger),
      ).rejects.toThrow('Forbidden');
    });

    it('should recreate HTTP trigger when trigger config changes during update', async () => {
      const fnWithTrigger = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
      };

      const stateWithOldTriggerConfig: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-http-trigger:default:test-function',
                id: 'http-trigger',
                type: 'ALIYUN_FC3_HTTP_TRIGGER',
                attributes: { authType: 'anonymous', methods: ['GET'] },
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedFc3Operations.deleteTrigger.mockResolvedValue(undefined);
      mockedFc3Operations.createTrigger.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, fnWithTrigger, stateWithOldTriggerConfig);

      expect(mockedFc3Operations.deleteTrigger).toHaveBeenCalledWith(
        'test-function',
        'http-trigger',
      );
      expect(mockedFc3Operations.createTrigger).toHaveBeenCalledWith(
        'test-function',
        'http-trigger',
        'http',
        expect.objectContaining({ authType: 'anonymous' }),
      );
    });

    it('should ignore TriggerNotFound when recreating HTTP trigger during update', async () => {
      const fnWithTrigger = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
      };

      const stateWithOldTriggerConfig: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-http-trigger:default:test-function',
                id: 'http-trigger',
                type: 'ALIYUN_FC3_HTTP_TRIGGER',
                attributes: { authType: 'anonymous', methods: ['GET'] },
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedFc3Operations.deleteTrigger.mockRejectedValue({ code: 'TriggerNotFound' });
      mockedFc3Operations.createTrigger.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, fnWithTrigger, stateWithOldTriggerConfig);

      expect(mockedFc3Operations.deleteTrigger).toHaveBeenCalledWith(
        'test-function',
        'http-trigger',
      );
      expect(mockedFc3Operations.createTrigger).toHaveBeenCalled();
    });

    it('should fetch certificate when adding a binding with certificate_id during update', async () => {
      const fnWithCertDomain = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
        domains: [
          {
            domain_name: 'api.example.com',
            path: '/*',
            protocol: ['HTTPS' as const],
            certificate_id: 'cert-123',
          },
        ],
      };

      const stateWithoutDomain: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedFc3Operations.createCustomDomain.mockResolvedValue(undefined);
      mockedCasOperations.getCertificate.mockResolvedValue({ cert: 'cert-body', key: 'key-body' });
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, fnWithCertDomain, stateWithoutDomain);

      expect(mockedCasOperations.getCertificate).toHaveBeenCalledWith('cert-123');
      expect(mockedFc3Operations.createCustomDomain).toHaveBeenCalledWith(
        'api.example.com',
        'HTTPS',
        [{ path: '/*', functionName: 'test-function' }],
        {
          certName: 'test-service-default-fc3-domain',
          certificate: 'cert-body',
          privateKey: 'key-body',
        },
      );
    });

    it('should throw CERT_REFERENCE_NOT_FOUND when certificate missing during binding creation in update', async () => {
      const fnWithCertDomain = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
        domains: [
          {
            domain_name: 'api.example.com',
            path: '/*',
            protocol: ['HTTPS' as const],
            certificate_id: 'cert-missing',
          },
        ],
      };

      const stateWithoutDomain: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedCasOperations.getCertificate.mockResolvedValue(null);

      await expect(
        updateResource(mockContext, fnWithCertDomain, stateWithoutDomain),
      ).rejects.toThrow('Certificate reference "cert-missing" could not be resolved.');
      expect(mockedFc3Operations.createCustomDomain).not.toHaveBeenCalled();
    });

    it('treats an already-vanished domain release as converged (no-op)', async () => {
      const fnWithoutLifecycle = { ...testFunction };

      const stateWithDomain: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-custom-domain:default:api.example.com',
                id: 'api.example.com',
                type: 'ALIYUN_FC3_CUSTOM_DOMAIN',
                paths: ['/*'],
                attributes: { protocol: 'HTTPS' },
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedFc3Operations.getCustomDomain.mockResolvedValue(null);
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, fnWithoutLifecycle, stateWithDomain);

      expect(mockedFc3Operations.deleteCustomDomain).not.toHaveBeenCalled();
      expect(mockedFc3Operations.updateCustomDomain).not.toHaveBeenCalled();
    });

    it('swaps domains: releases the removed binding and creates the new one', async () => {
      const fnWithNewDomain = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
        domains: [{ domain_name: 'new.example.com', path: '/*', protocol: ['HTTPS' as const] }],
      };

      const stateWithOldDomain: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-custom-domain:default:old.example.com',
                id: 'old.example.com',
                type: 'ALIYUN_FC3_CUSTOM_DOMAIN',
                paths: ['/*'],
                attributes: { protocol: 'HTTPS' },
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      // Domains are reconciled in sorted order: new.example.com is probed
      // first (nothing live → create), then old.example.com is released.
      mockedFc3Operations.getCustomDomain.mockResolvedValueOnce(null).mockResolvedValueOnce({
        domainName: 'old.example.com',
        protocol: 'HTTPS',
        routeConfig: { routes: [{ path: '/*', functionName: 'test-function' }] },
      });
      mockedFc3Operations.deleteCustomDomain.mockResolvedValue(undefined);
      mockedFc3Operations.createCustomDomain.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, fnWithNewDomain, stateWithOldDomain);

      expect(mockedFc3Operations.deleteCustomDomain).toHaveBeenCalledWith('old.example.com');
      expect(mockedFc3Operations.createCustomDomain).toHaveBeenCalledWith(
        'new.example.com',
        'HTTPS',
        [{ path: '/*', functionName: 'test-function' }],
        undefined,
      );
    });

    it('should fetch certificate and pass certConfig for a new binding added during update', async () => {
      const fnWithNewCertDomain = {
        ...testFunction,
        triggers: { http: { auth_type: 'public' as const } },
        domains: [
          {
            domain_name: 'new.example.com',
            path: '/*',
            protocol: ['HTTPS' as const],
            certificate_id: 'cert-123',
          },
        ],
      };

      const stateWithOldDomain: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-custom-domain:default:old.example.com',
                id: 'old.example.com',
                type: 'ALIYUN_FC3_CUSTOM_DOMAIN',
                paths: ['/*'],
                attributes: { protocol: 'HTTPS' },
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      // Sorted reconcile order: new.example.com probed first (nothing live),
      // then old.example.com is released.
      mockedFc3Operations.getCustomDomain.mockResolvedValueOnce(null).mockResolvedValueOnce({
        domainName: 'old.example.com',
        protocol: 'HTTPS',
        routeConfig: { routes: [{ path: '/*', functionName: 'test-function' }] },
      });
      mockedFc3Operations.deleteCustomDomain.mockResolvedValue(undefined);
      mockedFc3Operations.createCustomDomain.mockResolvedValue(undefined);
      mockedCasOperations.getCertificate.mockResolvedValue({ cert: 'cert-body', key: 'key-body' });
      mockedStateManager.setResource.mockReturnValue(initialState);

      await updateResource(mockContext, fnWithNewCertDomain, stateWithOldDomain);

      expect(mockedCasOperations.getCertificate).toHaveBeenCalledWith('cert-123');
      expect(mockedFc3Operations.createCustomDomain).toHaveBeenCalledWith(
        'new.example.com',
        'HTTPS',
        [{ path: '/*', functionName: 'test-function' }],
        {
          certName: 'test-service-default-fc3-domain',
          certificate: 'cert-body',
          privateKey: 'key-body',
        },
      );
    });
  });

  describe('deleteResource', () => {
    it('should delete resource and remove from state', async () => {
      const stateWithFunction: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                functionName: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.deleteFunction.mockResolvedValue(undefined);
      mockedStateManager.removeResource.mockReturnValue(initialState);

      const result = await deleteResource(
        mockContext,
        'test-function',
        'functions.test_fn',
        stateWithFunction,
      );

      expect(mockedFc3Operations.deleteFunction).toHaveBeenCalledWith('test-function');
      expect(mockedStateManager.removeResource).toHaveBeenCalledWith(
        stateWithFunction,
        'functions.test_fn',
      );
      expect(result).toEqual(initialState);
    });

    it('should propagate unexpected errors from deleteFunction', async () => {
      const stateWithFunction: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                functionName: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      const error = new Error('Delete failed');
      mockedFc3Operations.deleteFunction.mockRejectedValue(error);

      await expect(
        deleteResource(mockContext, 'test-function', 'functions.test_fn', stateWithFunction),
      ).rejects.toThrow('Delete failed');
    });

    it('should skip deleteFunction and clean up dependents when no FC function instance exists (tainted)', async () => {
      const taintedState: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
                roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
                id: 'test-app-test-service-default-fc-role',
                type: 'ALIYUN_RAM_ROLE',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
            status: 'tainted',
          },
        },
      };

      mockedStateManager.removeResource.mockReturnValue(initialState);

      const result = await deleteResource(
        mockContext,
        'test-function',
        'functions.test_fn',
        taintedState,
      );

      expect(mockedFc3Operations.deleteFunction).not.toHaveBeenCalled();
      expect(mockedRamOperations.deleteRole).toHaveBeenCalledWith(
        'test-app-test-service-default-fc-role',
        undefined,
      );
      expect(result).toEqual(initialState);
    });

    it('should warn and continue cleanup when deleteFunction returns FunctionNotFound', async () => {
      const stateWithFunction: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                functionName: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
                roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
                id: 'test-app-test-service-default-fc-role',
                type: 'ALIYUN_RAM_ROLE',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      const notFoundError = Object.assign(new Error('Function not found'), {
        code: 'FunctionNotFound',
      });
      mockedFc3Operations.deleteFunction.mockRejectedValue(notFoundError);
      mockedStateManager.removeResource.mockReturnValue(initialState);

      const result = await deleteResource(
        mockContext,
        'test-function',
        'functions.test_fn',
        stateWithFunction,
      );

      expect(mockedLogger.warn).toHaveBeenCalledWith(
        expect.stringContaining('not found in provider'),
      );
      expect(mockedRamOperations.deleteRole).toHaveBeenCalled();
      expect(result).toEqual(initialState);
    });

    it('should delete all dependent resource types in reverse order', async () => {
      const stateWithAllDeps: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:sls_project:default:test-sls',
                id: 'test-sls',
                type: 'ALIYUN_SLS_PROJECT',
              },
              {
                sid: 'si:aliyun:sls_logstore:default:test-sls/test-logstore',
                id: 'test-sls/test-logstore',
                type: 'ALIYUN_SLS_LOGSTORE',
              },
              {
                sid: 'si:aliyun:sls_index:default:test-sls/test-logstore/index',
                id: 'test-sls/test-logstore/index',
                type: 'ALIYUN_SLS_INDEX',
              },
              {
                sid: 'si:aliyun:ram:default:test-role',
                id: 'test-role',
                type: 'ALIYUN_RAM_ROLE',
              },
              {
                sid: 'si:aliyun:ecs_sg:default:sg-123',
                id: 'sg-123',
                type: 'ALIYUN_ECS_SECURITY_GROUP',
              },
              {
                sid: 'si:aliyun:nas_ag:default:nas-access',
                id: 'nas-access',
                type: 'ALIYUN_NAS_ACCESS_GROUP',
              },
              {
                sid: 'si:aliyun:nas_fs:default:fs-123',
                id: 'fs-123',
                type: 'ALIYUN_NAS_FILE_SYSTEM',
              },
              {
                sid: 'si:aliyun:nas_mt:default:fs-123/mt-domain.com',
                id: 'fs-123/mt-domain.com',
                type: 'ALIYUN_NAS_MOUNT_TARGET',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.deleteFunction.mockResolvedValue(undefined);
      mockedStateManager.removeResource.mockReturnValue(initialState);

      await deleteResource(mockContext, 'test-function', 'functions.test_fn', stateWithAllDeps);

      expect(mockedNasOperations.deleteMountTarget).toHaveBeenCalledWith('fs-123', 'mt-domain.com');
      expect(mockedNasOperations.deleteFileSystem).toHaveBeenCalledWith('fs-123');
      expect(mockedNasOperations.deleteAccessGroup).toHaveBeenCalledWith('nas-access');
      expect(mockedEcsOperations.deleteSecurityGroup).toHaveBeenCalledWith('sg-123');
      expect(mockedRamOperations.deleteRole).toHaveBeenCalledWith('test-role', undefined);
      expect(mockedSlsOperations.deleteIndex).toHaveBeenCalledWith('test-sls', 'test-logstore');
      expect(mockedSlsOperations.deleteLogstore).toHaveBeenCalledWith('test-sls', 'test-logstore');
      expect(mockedSlsOperations.deleteProject).not.toHaveBeenCalled();
    });

    it('should propagate dependent resource deletion failure and keep state', async () => {
      const stateWithDeps: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:ram:default:test-role',
                id: 'test-role',
                type: 'ALIYUN_RAM_ROLE',
              },
              {
                sid: 'si:aliyun:sls:default:test-sls',
                id: 'test-sls',
                type: 'ALIYUN_SLS_PROJECT',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.deleteFunction.mockResolvedValue(undefined);
      mockedRamOperations.deleteRole.mockRejectedValue(new Error('role delete failed'));
      mockedSlsOperations.deleteProject.mockResolvedValue(undefined);
      mockedStateManager.removeResource.mockReturnValue(initialState);

      await expect(
        deleteResource(mockContext, 'test-function', 'functions.test_fn', stateWithDeps),
      ).rejects.toThrow('role delete failed');

      expect(mockedSlsOperations.deleteProject).not.toHaveBeenCalled();
      expect(mockedRamOperations.deleteRole).toHaveBeenCalled();
      expect(mockedStateManager.removeResource).not.toHaveBeenCalled();
    });

    it('should warn for unknown resource type during dependent deletion', async () => {
      const stateWithUnknown: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:unknown:default:unknown-1',
                id: 'unknown-1',
                type: 'ALIYUN_UNKNOWN_RESOURCE',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.deleteFunction.mockResolvedValue(undefined);
      mockedStateManager.removeResource.mockReturnValue(initialState);

      await deleteResource(mockContext, 'test-function', 'functions.test_fn', stateWithUnknown);

      expect(mockedLogger.warn).toHaveBeenCalledWith(
        expect.stringContaining('ALIYUN_UNKNOWN_RESOURCE'),
      );
    });

    it('should skip deletion of instances with undefined type', async () => {
      const stateWithUndefined: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:bad:default:bad-1',
                id: 'bad-1',
                type: 'includes_undefined_type',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.deleteFunction.mockResolvedValue(undefined);
      mockedStateManager.removeResource.mockReturnValue(initialState);

      await deleteResource(mockContext, 'test-function', 'functions.test_fn', stateWithUndefined);

      expect(mockedFc3Operations.deleteFunction).toHaveBeenCalled();
    });

    it('should delete HTTP trigger before deleting function', async () => {
      const stateWithTrigger: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-http-trigger:default:test-function',
                id: 'http-trigger',
                type: 'ALIYUN_FC3_HTTP_TRIGGER',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.deleteFunction.mockResolvedValue(undefined);
      mockedStateManager.removeResource.mockReturnValue(initialState);

      await deleteResource(mockContext, 'test-function', 'functions.test_fn', stateWithTrigger);

      expect(mockedFc3Operations.deleteTrigger).toHaveBeenCalledWith(
        'test-function',
        'http-trigger',
      );
      expect(mockedFc3Operations.deleteFunction).toHaveBeenCalledWith('test-function');
    });

    it('should release custom domain routes before deleting function', async () => {
      const stateWithDomain: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-custom-domain:default:api.example.com',
                id: 'api.example.com',
                type: 'ALIYUN_FC3_CUSTOM_DOMAIN',
                paths: ['/*'],
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.deleteFunction.mockResolvedValue(undefined);
      mockedFc3Operations.getCustomDomain.mockResolvedValue({
        domainName: 'api.example.com',
        protocol: 'HTTPS',
        routeConfig: { routes: [{ path: '/*', functionName: 'test-function' }] },
      });
      mockedFc3Operations.deleteCustomDomain.mockResolvedValue(undefined);
      mockedStateManager.removeResource.mockReturnValue(initialState);

      await deleteResource(mockContext, 'test-function', 'functions.test_fn', stateWithDomain);

      expect(mockedFc3Operations.deleteCustomDomain).toHaveBeenCalledWith('api.example.com');
      expect(mockedFc3Operations.deleteFunction).toHaveBeenCalledWith('test-function');
      const domainDeleteOrder = mockedFc3Operations.deleteCustomDomain.mock.invocationCallOrder[0];
      const functionDeleteOrder = mockedFc3Operations.deleteFunction.mock.invocationCallOrder[0];
      expect(domainDeleteOrder).toBeLessThan(functionDeleteOrder);
    });

    it('keeps a shared domain alive when other functions still hold routes during delete', async () => {
      const stateWithDomain: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-custom-domain:default:api.example.com',
                id: 'api.example.com',
                type: 'ALIYUN_FC3_CUSTOM_DOMAIN',
                paths: ['/api/*'],
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.deleteFunction.mockResolvedValue(undefined);
      mockedFc3Operations.getCustomDomain.mockResolvedValue({
        domainName: 'api.example.com',
        protocol: 'HTTPS',
        routeConfig: {
          routes: [
            { path: '/api/*', functionName: 'test-function' },
            { path: '/admin/*', functionName: 'fn_admin' },
          ],
        },
      });
      mockedStateManager.removeResource.mockReturnValue(initialState);

      await deleteResource(mockContext, 'test-function', 'functions.test_fn', stateWithDomain);

      expect(mockedFc3Operations.deleteCustomDomain).not.toHaveBeenCalled();
      expect(mockedFc3Operations.updateCustomDomain).toHaveBeenCalledWith('api.example.com', {
        routes: [{ path: '/admin/*', functionName: 'fn_admin' }],
      });
      expect(mockedFc3Operations.deleteFunction).toHaveBeenCalledWith('test-function');
    });

    it('should ignore TriggerNotFound when deleting HTTP trigger during delete', async () => {
      const stateWithTrigger: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-http-trigger:default:test-function',
                id: 'http-trigger',
                type: 'ALIYUN_FC3_HTTP_TRIGGER',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.deleteFunction.mockResolvedValue(undefined);
      mockedFc3Operations.deleteTrigger.mockRejectedValue({ code: 'TriggerNotFound' });
      mockedStateManager.removeResource.mockReturnValue(initialState);

      await deleteResource(mockContext, 'test-function', 'functions.test_fn', stateWithTrigger);

      expect(mockedFc3Operations.deleteTrigger).toHaveBeenCalledWith(
        'test-function',
        'http-trigger',
      );
      expect(mockedFc3Operations.deleteFunction).toHaveBeenCalledWith('test-function');
      expect(mockedLogger.warn).toHaveBeenCalled();
    });

    it('should rethrow unexpected errors when deleting HTTP trigger during delete', async () => {
      const stateWithTrigger: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-http-trigger:default:test-function',
                id: 'http-trigger',
                type: 'ALIYUN_FC3_HTTP_TRIGGER',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.deleteTrigger.mockRejectedValue(
        Object.assign(new Error('Forbidden'), { code: 'Forbidden' }),
      );

      await expect(
        deleteResource(mockContext, 'test-function', 'functions.test_fn', stateWithTrigger),
      ).rejects.toThrow('Forbidden');
    });

    it('treats an already-vanished domain during delete as converged (no delete call)', async () => {
      const stateWithDomain: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-custom-domain:default:api.example.com',
                id: 'api.example.com',
                type: 'ALIYUN_FC3_CUSTOM_DOMAIN',
                paths: ['/*'],
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.deleteFunction.mockResolvedValue(undefined);
      mockedFc3Operations.getCustomDomain.mockResolvedValue(null);
      mockedStateManager.removeResource.mockReturnValue(initialState);

      await deleteResource(mockContext, 'test-function', 'functions.test_fn', stateWithDomain);

      expect(mockedFc3Operations.deleteCustomDomain).not.toHaveBeenCalled();
      expect(mockedFc3Operations.deleteFunction).toHaveBeenCalledWith('test-function');
    });

    it('should rethrow unexpected errors when releasing custom domain during delete', async () => {
      const stateWithDomain: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:fc3-custom-domain:default:api.example.com',
                id: 'api.example.com',
                type: 'ALIYUN_FC3_CUSTOM_DOMAIN',
                paths: ['/*'],
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.getCustomDomain.mockResolvedValue({
        domainName: 'api.example.com',
        protocol: 'HTTPS',
        routeConfig: { routes: [{ path: '/*', functionName: 'test-function' }] },
      });
      mockedFc3Operations.deleteCustomDomain.mockRejectedValue(
        Object.assign(new Error('Forbidden'), { code: 'Forbidden' }),
      );

      await expect(
        deleteResource(mockContext, 'test-function', 'functions.test_fn', stateWithDomain),
      ).rejects.toThrow('Forbidden');
    });
  });

  describe('createResource with dependent resources', () => {
    const fnWithLog = {
      ...testFunction,
      log: true,
    };

    const fnWithNetwork = {
      ...testFunction,
      network: {
        vpc_id: 'vpc-123',
        subnet_ids: ['vsw-123'],
        security_group: {
          name: 'test-sg',
          ingress: ['80/80:tcp:0.0.0.0/0'],
          egress: [] as string[],
        },
      },
    };

    const fnWithNas = {
      ...testFunction,
      network: {
        vpc_id: 'vpc-123',
        subnet_ids: ['vsw-123'],
        security_group: {
          name: 'test-sg',
          ingress: [] as string[],
          egress: [] as string[],
        },
      },
      storage: {
        nas: [
          {
            storage_class: NasStorageClassEnum.STANDARD_CAPACITY,
            mount_path: '/mnt/data',
          },
        ],
      },
    };

    it('should create SLS project, logstore, and index when log is true', async () => {
      mockedFc3Operations.getFunction.mockResolvedValueOnce(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, fnWithLog, initialState);

      expect(mockedSlsOperations.createProject).toHaveBeenCalledWith('test-app-default-sls');
      expect(mockedSlsOperations.createLogstore).toHaveBeenCalledWith(
        'test-app-default-sls',
        'test-service-default-test-fn-fn-logs',
      );
      expect(mockedSlsOperations.createIndex).toHaveBeenCalledWith(
        'test-app-default-sls',
        'test-service-default-test-fn-fn-logs',
      );
      expect(mockedSlsOperations.waitForLogstore).toHaveBeenCalled();
      expect(mockedFc3Types.functionToFc3Config).toHaveBeenCalled();
    });

    it('should reuse existing SLS resources when they exist in state', async () => {
      const stateWithSls: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:sls_project:default:existing-project',
                id: 'existing-project',
                type: 'ALIYUN_SLS_PROJECT',
              },
              {
                sid: 'si:aliyun:sls_logstore:default:existing-project/existing-logstore',
                id: 'existing-project/existing-logstore',
                type: 'ALIYUN_SLS_LOGSTORE',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
            status: 'tainted',
          },
        },
      };

      mockedFc3Operations.getFunction.mockResolvedValue(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...stateWithSls, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, fnWithLog, stateWithSls);

      expect(mockedSlsOperations.createProject).not.toHaveBeenCalled();
      expect(mockedSlsOperations.createLogstore).not.toHaveBeenCalled();
    });

    it('creates function logstore under the shared project on fresh deploy', async () => {
      mockedFc3Operations.getFunction.mockResolvedValueOnce(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const realStateManager = jest.requireActual('../../../../src/common/stateManager');
      mockedStateManager.setResource.mockImplementation(
        (state: StateFile, logicalId: string, resourceState: unknown) =>
          realStateManager.setResource(state, logicalId, resourceState),
      );

      const result = await createResource(mockContext, fnWithLog, initialState);

      expect(mockedSlsOperations.createProject).toHaveBeenCalledWith('test-app-default-sls');
      expect(mockedSlsOperations.createLogstore).toHaveBeenCalledWith(
        'test-app-default-sls',
        'test-service-default-test-fn-fn-logs',
      );
      const fnResource = result.resources['functions.test_fn'];
      const instanceTypes = fnResource.instances.map((i) => i.type as string);
      expect(instanceTypes).not.toContain('ALIYUN_SLS_PROJECT');
      expect(instanceTypes).toContain('ALIYUN_SLS_LOGSTORE');
      expect(instanceTypes).toContain('ALIYUN_SLS_INDEX');
      expect(result.stages?.default?.shared?.['logs.project']).toBeDefined();
    });

    it('preserves legacy SLS project and logstore instances on redeploy', async () => {
      const stateWithLegacySls: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:sls_project:default:legacy-project',
                id: 'legacy-project',
                type: 'ALIYUN_SLS_PROJECT',
              },
              {
                sid: 'si:aliyun:sls_logstore:default:legacy-project/legacy-logstore',
                id: 'legacy-project/legacy-logstore',
                type: 'ALIYUN_SLS_LOGSTORE',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
            status: 'tainted',
          },
        },
      };

      mockedFc3Operations.getFunction.mockResolvedValue(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const realStateManager = jest.requireActual('../../../../src/common/stateManager');
      mockedStateManager.setResource.mockImplementation(
        (state: StateFile, logicalId: string, resourceState: unknown) =>
          realStateManager.setResource(state, logicalId, resourceState),
      );

      const result = await createResource(mockContext, fnWithLog, stateWithLegacySls);

      expect(mockedSlsOperations.createProject).not.toHaveBeenCalled();
      expect(mockedSlsOperations.createLogstore).not.toHaveBeenCalled();
      const fnResource = result.resources['functions.test_fn'];
      const instanceTypes = fnResource.instances.map((i) => i.type as string);
      expect(instanceTypes).toContain('ALIYUN_SLS_PROJECT');
      expect(instanceTypes).toContain('ALIYUN_SLS_LOGSTORE');
    });

    it('should create security group when function has network config', async () => {
      mockedFc3Operations.getFunction.mockResolvedValueOnce(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, fnWithNetwork, initialState);

      expect(mockedEcsOperations.createSecurityGroup).toHaveBeenCalledWith(
        'test-sg',
        'vpc-123',
        fnWithNetwork.network.security_group.ingress,
        fnWithNetwork.network.security_group.egress,
      );
    });

    it('should reuse existing security group when it exists in state', async () => {
      const stateWithSg: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:ecs_sg:default:sg-existing',
                id: 'sg-existing',
                type: 'ALIYUN_ECS_SECURITY_GROUP',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
            status: 'tainted',
          },
        },
      };

      mockedFc3Operations.getFunction.mockResolvedValue(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...stateWithSg, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, fnWithNetwork, stateWithSg);

      expect(mockedEcsOperations.createSecurityGroup).not.toHaveBeenCalled();
    });

    it('should create NAS resources when storage.nas is configured', async () => {
      mockedFc3Operations.getFunction.mockResolvedValueOnce(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, fnWithNas, initialState);

      expect(mockedNasOperations.createAccessGroup).toHaveBeenCalledWith(
        expect.stringContaining('nas-access'),
      );
      expect(mockedNasOperations.createAccessRule).toHaveBeenCalledWith(
        expect.stringContaining('nas-access'),
        '10.0.0.0/8',
      );
      expect(mockedNasOperations.createFileSystem).toHaveBeenCalledWith(
        NasStorageClassEnum.STANDARD_CAPACITY,
        'test-function',
      );
      expect(mockedNasOperations.createMountTarget).toHaveBeenCalledWith(
        'fs-123',
        expect.stringContaining('nas-access'),
        'vpc-123',
        'vsw-123',
      );
    });

    it('should reuse existing NAS resources when they exist in state', async () => {
      const stateWithNas: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:ecs_sg:default:sg-existing',
                id: 'sg-existing',
                type: 'ALIYUN_ECS_SECURITY_GROUP',
              },
              {
                sid: 'si:aliyun:nas_fs:default:fs-existing',
                id: 'fs-existing',
                type: 'ALIYUN_NAS_FILE_SYSTEM',
              },
              {
                sid: 'si:aliyun:nas_mt:default:fs-existing/mt-domain.nas.cn-hangzhou.com',
                id: 'fs-existing/mt-domain.nas.cn-hangzhou.com',
                type: 'ALIYUN_NAS_MOUNT_TARGET',
                accessGroupName: 'existing-access-group',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
            status: 'tainted',
          },
        },
      };

      mockedFc3Operations.getFunction.mockResolvedValue(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...stateWithNas, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, fnWithNas, stateWithNas);

      expect(mockedNasOperations.createAccessGroup).not.toHaveBeenCalled();
      expect(mockedNasOperations.createFileSystem).not.toHaveBeenCalled();
      expect(mockedNasOperations.createMountTarget).not.toHaveBeenCalled();
    });
  });

  describe('createResource buildFc3InstanceFromProvider branches', () => {
    it('should include vpcConfig, gpuConfig, nasConfig, logConfig, customContainerConfig from provider info', async () => {
      const functionInfoWithAll = {
        ...mockFunctionInfo,
        vpcConfig: {
          vpcId: 'vpc-123',
          vSwitchIds: ['vsw-1'],
          securityGroupId: 'sg-1',
        },
        gpuConfig: {
          gpuMemorySize: 16384,
          gpuType: 'fc.gpu.tesla.1',
        },
        nasConfig: {
          userId: 10003,
          groupId: 10003,
          mountPoints: [
            {
              serverAddr: 'mt.nas.cn-hangzhou.com:/',
              mountDir: '/mnt/data',
              enableTls: false,
            },
          ],
        },
        logConfig: {
          project: 'test-project',
          logstore: 'test-logstore',
          enableRequestMetrics: true,
          enableInstanceMetrics: true,
          logBeginRule: 'DefaultRegex',
        },
        customContainerConfig: {
          image: 'registry.cn-hangzhou.aliyuncs.com/test/image:latest',
          entrypoint: ['/app/start'],
          command: ['--port', '9000'],
          port: 9000,
          accelerationType: 'Default',
        },
        description: 'Test function',
        internetAccess: true,
        role: 'acs:ram::123456789012:role/test-role',
        codeSize: 1024,
        createdTime: '2025-01-01T00:00:00Z',
        state: 'Active',
        stateReason: '',
        stateReasonCode: '',
        lastUpdateStatus: 'Successful',
        lastUpdateStatusReason: '',
        lastUpdateStatusReasonCode: '',
        tags: [{ Key: 'si-owned-by', Value: 'test-app-test-service:functions.test_fn' }],
      };

      mockedFc3Operations.getFunction.mockResolvedValue(functionInfoWithAll);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, testFunction, initialState);

      const lastCall =
        mockedStateManager.setResource.mock.calls[
          mockedStateManager.setResource.mock.calls.length - 1
        ];
      const resourceState = lastCall[2];
      const fcInstance = resourceState.instances.find(
        (i: { type: string }) => i.type === 'ALIYUN_FC3_FUNCTION',
      );

      expect(fcInstance.vpcConfig).toEqual({
        vpcId: 'vpc-123',
        vSwitchIds: ['vsw-1'],
        securityGroupId: 'sg-1',
      });
      expect(fcInstance.gpuConfig).toEqual({
        gpuMemorySize: 16384,
        gpuType: 'fc.gpu.tesla.1',
      });
      expect(fcInstance.nasConfig).toEqual({
        userId: 10003,
        groupId: 10003,
        mountPoints: [
          {
            serverAddr: 'mt.nas.cn-hangzhou.com:/',
            mountDir: '/mnt/data',
            enableTls: false,
          },
        ],
      });
      expect(fcInstance.logConfig).toEqual({
        project: 'test-project',
        logstore: 'test-logstore',
        enableRequestMetrics: true,
        enableInstanceMetrics: true,
        logBeginRule: 'DefaultRegex',
      });
      expect(fcInstance.customContainerConfig).toEqual({
        image: 'registry.cn-hangzhou.aliyuncs.com/test/image:latest',
        entrypoint: ['/app/start'],
        command: ['--port', '9000'],
        port: 9000,
        accelerationType: 'Default',
      });
      expect(fcInstance.description).toBe('Test function');
      expect(fcInstance.internetAccess).toBe(true);
      expect(fcInstance.role).toBe('acs:ram::123456789012:role/test-role');
      expect(fcInstance.functionArn).toBe(
        'arn:acs:fc:cn-hangzhou:123456789012:function/test-function',
      );
      expect(fcInstance.tags).toEqual([
        { key: 'si-owned-by', value: 'test-app-test-service:functions.test_fn' },
      ]);
    });

    it('should handle nasConfig with undefined mountPoints', async () => {
      const functionInfoNasNoMounts = {
        ...mockFunctionInfo,
        nasConfig: {
          userId: 10003,
          groupId: 10003,
        },
      };

      mockedFc3Operations.getFunction.mockResolvedValue(functionInfoNasNoMounts);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, testFunction, initialState);

      const lastCall =
        mockedStateManager.setResource.mock.calls[
          mockedStateManager.setResource.mock.calls.length - 1
        ];
      const resourceState = lastCall[2];
      const fcInstance = resourceState.instances.find(
        (i: { type: string }) => i.type === 'ALIYUN_FC3_FUNCTION',
      );

      expect(fcInstance.nasConfig).toEqual({
        userId: 10003,
        groupId: 10003,
        mountPoints: [],
      });
    });

    it('should use null fallbacks for missing provider info fields', async () => {
      const minimalFunctionInfo = {
        functionName: undefined,
        functionId: undefined,
        runtime: undefined,
        handler: undefined,
        memorySize: undefined,
        timeout: undefined,
        diskSize: undefined,
        cpu: undefined,
        environmentVariables: undefined,
        vpcConfig: { vpcId: undefined, vSwitchIds: undefined, securityGroupId: undefined },
        gpuConfig: { gpuMemorySize: undefined, gpuType: undefined },
        nasConfig: {
          userId: undefined,
          groupId: undefined,
          mountPoints: [{ serverAddr: undefined, mountDir: undefined, enableTls: undefined }],
        },
        logConfig: {
          project: undefined,
          logstore: undefined,
          enableRequestMetrics: undefined,
          enableInstanceMetrics: undefined,
          logBeginRule: undefined,
        },
        customContainerConfig: {
          image: undefined,
          entrypoint: undefined,
          command: undefined,
          port: undefined,
          accelerationType: undefined,
        },
        description: undefined,
        internetAccess: undefined,
        role: undefined,
        codeChecksum: undefined,
        codeSize: undefined,
        createdTime: undefined,
        lastModifiedTime: undefined,
        state: undefined,
        stateReason: undefined,
        stateReasonCode: undefined,
        lastUpdateStatus: undefined,
        lastUpdateStatusReason: undefined,
        lastUpdateStatusReasonCode: undefined,
      };

      mockedFc3Operations.getFunction.mockResolvedValue(minimalFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);

      await createResource(mockContext, testFunction, initialState);

      const lastCall =
        mockedStateManager.setResource.mock.calls[
          mockedStateManager.setResource.mock.calls.length - 1
        ];
      const resourceState = lastCall[2];
      const fcInstance = resourceState.instances.find(
        (i: { type: string }) => i.type === 'ALIYUN_FC3_FUNCTION',
      );

      expect(fcInstance.id).toBe('');
      expect(fcInstance.functionName).toBeNull();
      expect(fcInstance.functionId).toBeNull();
      expect(fcInstance.runtime).toBeNull();
      expect(fcInstance.handler).toBeNull();
      expect(fcInstance.memorySize).toBeNull();
      expect(fcInstance.timeout).toBeNull();
      expect(fcInstance.diskSize).toBeNull();
      expect(fcInstance.cpu).toBeNull();
      expect(fcInstance.environment).toEqual({});
      expect(fcInstance.vpcConfig).toEqual({
        vpcId: null,
        vSwitchIds: [],
        securityGroupId: null,
      });
      expect(fcInstance.gpuConfig).toEqual({
        gpuMemorySize: null,
        gpuType: null,
      });
      expect(fcInstance.nasConfig.mountPoints).toEqual([
        { serverAddr: null, mountDir: null, enableTls: null },
      ]);
      expect(fcInstance.logConfig).toEqual({
        project: null,
        logstore: null,
        enableRequestMetrics: null,
        enableInstanceMetrics: null,
        logBeginRule: null,
      });
      expect(fcInstance.customContainerConfig).toEqual({
        image: null,
        entrypoint: [],
        command: [],
        port: null,
        accelerationType: null,
      });
      expect(fcInstance.description).toBeNull();
      expect(fcInstance.internetAccess).toBeNull();
      expect(fcInstance.role).toBeNull();
      expect(fcInstance.codeChecksum).toBeNull();
      expect(fcInstance.codeSize).toBeNull();
      expect(fcInstance.createdTime).toBeNull();
      expect(fcInstance.lastModifiedTime).toBeNull();
      expect(fcInstance.state).toBeNull();
      expect(fcInstance.functionArn).toBeNull();
      expect(fcInstance.tags).toBeUndefined();
    });
  });

  describe('updateResource with dependent resources', () => {
    const fnWithLog = {
      ...testFunction,
      log: true,
    };

    const fnWithNetwork = {
      ...testFunction,
      network: {
        vpc_id: 'vpc-123',
        subnet_ids: ['vsw-123'],
        security_group: {
          name: 'test-sg',
          ingress: [] as string[],
          egress: [] as string[],
        },
      },
    };

    const fnWithNas = {
      ...testFunction,
      network: {
        vpc_id: 'vpc-123',
        subnet_ids: ['vsw-123'],
        security_group: {
          name: 'test-sg',
          ingress: [] as string[],
          egress: [] as string[],
        },
      },
      storage: {
        nas: [
          {
            storage_class: NasStorageClassEnum.STANDARD_CAPACITY,
            mount_path: '/mnt/data',
          },
        ],
      },
    };

    it('should create new SLS resources during update when log=true and no existing SLS', async () => {
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...initialState, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, fnWithLog, initialState);

      expect(mockedSlsOperations.createProject).toHaveBeenCalled();
      expect(mockedSlsOperations.createLogstore).toHaveBeenCalled();
      expect(mockedSlsOperations.createIndex).toHaveBeenCalled();
    });

    it('should reuse existing SLS resources during update', async () => {
      const stateWithSls: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:sls_project:default:my-project',
                id: 'my-project',
                type: 'ALIYUN_SLS_PROJECT',
              },
              {
                sid: 'si:aliyun:sls_logstore:default:my-project/my-logstore',
                id: 'my-project/my-logstore',
                type: 'ALIYUN_SLS_LOGSTORE',
              },
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...stateWithSls, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, fnWithLog, stateWithSls);

      expect(mockedSlsOperations.createProject).not.toHaveBeenCalled();
    });

    it('cleans up owned SLS resources when log changes from true to false', async () => {
      const stateWithSls: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: {
              ...mockDefinition,
              logConfig: {
                project: 'test-sls',
                logstore: 'test-logstore',
                enableRequestMetrics: true,
                enableInstanceMetrics: true,
              },
            },
            instances: [
              {
                sid: 'si:aliyun:sls_logstore:default:test-sls/test-logstore',
                id: 'test-sls/test-logstore',
                type: 'ALIYUN_SLS_LOGSTORE',
              },
              {
                sid: 'si:aliyun:sls_index:default:test-sls/test-logstore/index',
                id: 'test-sls/test-logstore/index',
                type: 'ALIYUN_SLS_INDEX',
              },
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockImplementation((s: StateFile) => s);

      await updateResource(mockContext, { ...testFunction, log: false }, stateWithSls);

      // Function log config is cleared through the config update path.
      expect(mockedFc3Operations.updateFunctionConfiguration).toHaveBeenCalled();
      // Owned index + logstore are deleted from the provider.
      expect(mockedSlsOperations.deleteIndex).toHaveBeenCalledWith('test-sls', 'test-logstore');
      expect(mockedSlsOperations.deleteLogstore).toHaveBeenCalledWith('test-sls', 'test-logstore');
      // SLS instances are dropped from the resulting state.
      const [, , resourceState] = mockedStateManager.setResource.mock.calls.at(-1) ?? [];
      const instanceTypes = (resourceState as { instances: Array<{ type: string }> }).instances.map(
        (i) => i.type,
      );
      expect(instanceTypes).not.toContain('ALIYUN_SLS_LOGSTORE');
      expect(instanceTypes).not.toContain('ALIYUN_SLS_INDEX');
      expect(instanceTypes).not.toContain('ALIYUN_SLS_PROJECT');
    });

    const stateWithSharedSls = (): StateFile => ({
      ...initialState,
      stages: {
        default: {
          resources: {},
          shared: {
            'logs.project': {
              mode: 'managed',
              region: 'cn-hangzhou',
              definition: { projectName: 'test-sls', region: 'cn-hangzhou', stage: 'default' },
              instances: [
                {
                  sid: 'si:aliyun:sls_project:default:test-sls',
                  type: 'ALIYUN_SLS_PROJECT',
                  id: 'test-sls',
                },
              ],
              lastUpdated: '2025-01-01T00:00:00Z',
            },
          },
        },
      },
      resources: {
        'functions.test_fn': {
          mode: 'managed',
          region: 'cn-hangzhou',
          definition: {
            ...mockDefinition,
            logConfig: { project: 'test-sls', logstore: 'test-logstore' },
          },
          instances: [
            {
              sid: 'si:aliyun:sls_logstore:default:test-sls/test-logstore',
              id: 'test-sls/test-logstore',
              type: 'ALIYUN_SLS_LOGSTORE',
            },
            {
              sid: 'si:aliyun:sls_index:default:test-sls/test-logstore/index',
              id: 'test-sls/test-logstore/index',
              type: 'ALIYUN_SLS_INDEX',
            },
            {
              sid: 'si:aliyun:fc3:default:test-function',
              id: 'test-function',
              type: 'ALIYUN_FC3_FUNCTION',
            },
          ],
          lastUpdated: '2025-01-01T00:00:00Z',
        },
      },
    });

    it('releases the shared SLS project when disabling log leaves no provider logstores', async () => {
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedSlsOperations.getProject.mockResolvedValue({
        projectName: 'test-sls',
        status: 'Normal',
      });
      mockedSlsOperations.getProjectTags.mockResolvedValue([
        { key: 'si-owned-by', value: 'test-app:shared:logs.project' },
      ]);
      mockedSlsOperations.listLogStores.mockResolvedValue([]);
      mockedStateManager.setResource.mockImplementation((s: StateFile) => s);

      const result = await updateResource(
        mockContext,
        { ...testFunction, log: false },
        stateWithSharedSls(),
      );

      expect(mockedSlsOperations.deleteLogstore).toHaveBeenCalledWith('test-sls', 'test-logstore');
      // Provider-side zero-logstore rule: project deleted and shared entry
      // removed from the returned state.
      expect(mockedSlsOperations.deleteProject).toHaveBeenCalledWith('test-sls');
      expect(result.stages?.default?.shared?.['logs.project']).toBeUndefined();
    });

    it('retains the shared SLS project when other logstores remain after disabling log', async () => {
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedSlsOperations.getProject.mockResolvedValue({
        projectName: 'test-sls',
        status: 'Normal',
      });
      mockedSlsOperations.getProjectTags.mockResolvedValue([
        { key: 'si-owned-by', value: 'test-app:shared:logs.project' },
      ]);
      mockedSlsOperations.listLogStores.mockResolvedValue(['apigw-logs']);
      mockedStateManager.setResource.mockImplementation((s: StateFile) => s);

      const result = await updateResource(
        mockContext,
        { ...testFunction, log: false },
        stateWithSharedSls(),
      );

      expect(mockedSlsOperations.deleteLogstore).toHaveBeenCalledWith('test-sls', 'test-logstore');
      // Another service/gateway still references the shared project.
      expect(mockedSlsOperations.deleteProject).not.toHaveBeenCalled();
      expect(result.stages?.default?.shared?.['logs.project']).toBeDefined();
    });

    it('should create new security group during update when network exists but no existing SG', async () => {
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...initialState, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, fnWithNetwork, initialState);

      expect(mockedEcsOperations.createSecurityGroup).toHaveBeenCalled();
    });

    it('should reuse existing security group during update', async () => {
      const stateWithSg: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:ecs_sg:default:sg-existing',
                id: 'sg-existing',
                type: 'ALIYUN_ECS_SECURITY_GROUP',
              },
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...stateWithSg, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, fnWithNetwork, stateWithSg);

      expect(mockedEcsOperations.createSecurityGroup).not.toHaveBeenCalled();
    });

    it('should create new NAS resources during update when NAS does not exist', async () => {
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...initialState, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, fnWithNas, initialState);

      expect(mockedNasOperations.createAccessGroup).toHaveBeenCalled();
      expect(mockedNasOperations.createFileSystem).toHaveBeenCalled();
      expect(mockedNasOperations.createMountTarget).toHaveBeenCalled();
    });

    it('does not create duplicate security group or role when NAS resources are missing', async () => {
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...initialState, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, fnWithNas, initialState);

      expect(mockedEcsOperations.createSecurityGroup).toHaveBeenCalledTimes(1);
      expect(mockedRamOperations.createRole).toHaveBeenCalledTimes(1);
      expect(mockedNasOperations.createFileSystem).toHaveBeenCalledTimes(1);
    });

    it('should reuse existing NAS mount targets during update', async () => {
      const stateWithNas: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:nas_fs:default:fs-existing',
                id: 'fs-existing',
                type: 'ALIYUN_NAS_FILE_SYSTEM',
              },
              {
                sid: 'si:aliyun:nas_mt:default:fs-existing/mt-domain.nas.cn-hangzhou.com',
                id: 'fs-existing/mt-domain.nas.cn-hangzhou.com',
                type: 'ALIYUN_NAS_MOUNT_TARGET',
              },
              {
                sid: 'si:aliyun:ecs_sg:default:sg-existing',
                id: 'sg-existing',
                type: 'ALIYUN_ECS_SECURITY_GROUP',
              },
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...stateWithNas, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, fnWithNas, stateWithNas);

      expect(mockedNasOperations.createAccessGroup).not.toHaveBeenCalled();
      expect(mockedNasOperations.createFileSystem).not.toHaveBeenCalled();
      expect(mockedNasOperations.createMountTarget).not.toHaveBeenCalled();
    });

    it('should skip updateFunctionConfiguration and updateFunctionCode when nothing changed', async () => {
      const stateWithMatch: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: { ...mockDefinition },
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...stateWithMatch, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, testFunction, stateWithMatch);

      expect(mockedLogger.warn).toHaveBeenCalledWith(
        expect.stringContaining('No changes detected'),
      );
    });

    it('should only update config (not code) when config changed but code did not', async () => {
      const stateWithSameCode: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: {
              ...mockDefinition,
              memorySize: 256,
            },
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      const newState = { ...stateWithSameCode, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, testFunction, stateWithSameCode);

      expect(mockedFc3Operations.updateFunctionConfiguration).toHaveBeenCalled();
      expect(mockedFc3Operations.updateFunctionCode).not.toHaveBeenCalled();
    });

    it('should only update code (not config) when code changed but config did not', async () => {
      const stateWithDifferentCode: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: {
              ...mockDefinition,
              codeHash: 'old-hash',
            },
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:ram:default:test-role',
                id: 'test-role',
                type: 'ALIYUN_RAM_ROLE',
                roleArn: 'acs:ram::123456789012:role/test-role',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...stateWithDifferentCode, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, testFunction, stateWithDifferentCode);

      expect(mockedFc3Operations.updateFunctionConfiguration).not.toHaveBeenCalled();
      expect(mockedFc3Operations.updateFunctionCode).toHaveBeenCalled();
    });
  });

  describe('createResource with iam.role configs', () => {
    beforeEach(() => {
      mockedFc3Operations.getFunction.mockResolvedValueOnce(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);
    });

    it('should skip createRole and use ARN directly when iam.role is a string (external role)', async () => {
      const fnWithExternalRole = {
        ...testFunction,
        iam: { role: 'acs:ram::123456789012:role/existing-role' },
      };

      await createResource(mockContext, fnWithExternalRole, initialState);

      // Should NOT call createRole for external roles
      expect(mockedRamOperations.createRole).not.toHaveBeenCalled();
      // Should pass the external ARN as the function role
      expect(mockedFc3Operations.createFunction).toHaveBeenCalledWith(
        expect.objectContaining({
          role: 'acs:ram::123456789012:role/existing-role',
        }),
        'test.zip',
        undefined,
      );
    });

    it('should use custom role name and pass managedPolicies when iam.role is an object with name', async () => {
      const fnWithCustomRole = {
        ...testFunction,
        iam: {
          role: {
            name: 'custom-role',
            statements: [
              {
                effect: 'Allow' as const,
                action: ['oss:GetObject'],
                resource: ['acs:oss:*:*:my-bucket/*'],
              },
            ],
            managed_policies: ['AliyunOSSFullAccess', 'AliyunLogFullAccess'],
          },
        },
      };

      mockedRamOperations.createRole.mockResolvedValueOnce({
        roleName: 'custom-role',
        arn: 'acs:ram::123456789012:role/custom-role',
        policyName: 'custom-role-policy',
        managedPolicies: ['AliyunOSSFullAccess', 'AliyunLogFullAccess'],
      });

      await createResource(mockContext, fnWithCustomRole, initialState);

      expect(mockedRamOperations.createRole).toHaveBeenCalledWith(
        'custom-role',
        ['fc.aliyuncs.com'],
        undefined,
        fnWithCustomRole.iam.role.statements,
        ['AliyunOSSFullAccess', 'AliyunLogFullAccess'],
        expect.any(Array),
      );
      expect(mockedFc3Operations.createFunction).toHaveBeenCalledWith(
        expect.objectContaining({
          role: 'acs:ram::123456789012:role/custom-role',
        }),
        'test.zip',
        undefined,
      );
    });

    it('should use default role name when iam.role is an object without name', async () => {
      const fnWithDefaultRole = {
        ...testFunction,
        iam: {
          role: {
            statements: [
              {
                effect: 'Allow' as const,
                action: ['oss:GetObject'],
                resource: ['*'],
              },
            ],
          },
        },
      };

      mockedRamOperations.createRole.mockResolvedValueOnce({
        roleName: 'test-app-test-service-default-cn-hangzhou-test-fn-role',
        arn: 'acs:ram::123456789012:role/test-app-test-service-default-cn-hangzhou-test-fn-role',
        policyName: 'test-app-test-service-default-cn-hangzhou-test-fn-role-policy',
      });

      await createResource(mockContext, fnWithDefaultRole, initialState);

      expect(mockedRamOperations.createRole).toHaveBeenCalledWith(
        'test-app-test-service-default-cn-hangzhou-test-fn-role',
        ['fc.aliyuncs.com'],
        undefined,
        fnWithDefaultRole.iam.role.statements,
        undefined,
        expect.any(Array),
      );
    });

    it('should store external:true in state instance for external roles', async () => {
      const fnWithExternalRole = {
        ...testFunction,
        iam: { role: 'acs:ram::123456789012:role/existing-role' },
      };

      mockedFc3Operations.getFunction.mockResolvedValueOnce(mockFunctionInfo);

      await createResource(mockContext, fnWithExternalRole, initialState);

      const lastCall =
        mockedStateManager.setResource.mock.calls[
          mockedStateManager.setResource.mock.calls.length - 1
        ];
      const resourceState = lastCall[2];
      const externalRoleInstance = resourceState.instances.find(
        (i: { type: string }) => i.type === 'ALIYUN_RAM_ROLE',
      );

      expect(externalRoleInstance).toBeDefined();
      expect(externalRoleInstance.external).toBe(true);
      expect(externalRoleInstance.roleArn).toBe('acs:ram::123456789012:role/existing-role');
    });
  });

  describe('updateResource with iam.role configs', () => {
    it('should skip role management when updating to external role', async () => {
      const stateWithRamRole: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
                roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
                id: 'test-app-test-service-default-fc-role',
                type: 'ALIYUN_RAM_ROLE',
              },
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      const fnWithExternalRole = {
        ...testFunction,
        iam: { role: 'acs:ram::123456789012:role/external-role' },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...stateWithRamRole, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, fnWithExternalRole, stateWithRamRole);

      // Should NOT manage existing role policy or trust policy
      expect(mockedRamOperations.getRole).not.toHaveBeenCalled();
      expect(mockedRamOperations.updateRoleTrustPolicy).not.toHaveBeenCalled();
      expect(mockedRamOperations.updateRolePolicy).not.toHaveBeenCalled();
      expect(mockedRamOperations.updateManagedPolicies).not.toHaveBeenCalled();
      // Should store the external ARN in state definition
      expect(mockedFc3Types.extractFc3Definition).toHaveBeenCalledWith(
        expect.objectContaining({
          role: 'acs:ram::123456789012:role/external-role',
        }),
        'mock-code-hash',
        expect.any(Object),
      );
    });

    it('should not probe RAM with the recorded ARN when redeploying an unchanged external role', async () => {
      const externalArn = 'acs:ram::123456789012:role/external-role';
      const stateWithExternalRole: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: { ...mockDefinition, iam: { role: externalArn } },
            instances: [
              {
                sid: 'si:aliyun:ram:default:external',
                id: externalArn,
                roleArn: externalArn,
                type: 'ALIYUN_RAM_ROLE',
                external: true,
              },
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue({ ...stateWithExternalRole, _updated: true });

      const fnWithExternal = { ...testFunction, iam: { role: externalArn } };
      await updateResource(mockContext, fnWithExternal, stateWithExternalRole);

      expect(mockedRamOperations.getRole).not.toHaveBeenCalled();
      expect(mockedRamOperations.createRole).not.toHaveBeenCalled();
      expect(mockedFc3Types.extractFc3Definition).toHaveBeenCalledWith(
        expect.objectContaining({ role: externalArn }),
        'mock-code-hash',
        expect.any(Object),
      );
    });

    it('should call updateRolePolicy when statements change during update', async () => {
      const stateWithIam: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: {
              ...mockDefinition,
              iam: {
                role: {
                  statements: [
                    {
                      effect: 'Allow',
                      action: ['oss:GetObject'],
                      resource: ['*'],
                    },
                  ],
                },
              },
            },
            instances: [
              {
                sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
                roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
                id: 'test-app-test-service-default-fc-role',
                type: 'ALIYUN_RAM_ROLE',
              },
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      const fnWithUpdatedStatements = {
        ...testFunction,
        iam: {
          role: {
            statements: [
              {
                effect: 'Allow' as const,
                action: ['oss:GetObject', 'oss:PutObject'],
                resource: ['*'],
              },
            ],
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...stateWithIam, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, fnWithUpdatedStatements, stateWithIam);

      expect(mockedRamOperations.updateRolePolicy).toHaveBeenCalledWith(
        'test-app-test-service-default-fc-role',
        fnWithUpdatedStatements.iam.role.statements,
        expect.any(Array),
      );
    });

    it('should call updateManagedPolicies when managed policies change during update', async () => {
      const stateWithIam: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: {
              ...mockDefinition,
              iam: {
                role: {
                  statements: [],
                  managed_policies: ['AliyunOSSFullAccess'],
                },
              },
            },
            instances: [
              {
                sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
                roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
                id: 'test-app-test-service-default-fc-role',
                type: 'ALIYUN_RAM_ROLE',
              },
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      const fnWithUpdatedPolicies = {
        ...testFunction,
        iam: {
          role: {
            statements: [],
            managed_policies: ['AliyunOSSFullAccess', 'AliyunLogFullAccess'],
          },
        },
      };

      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      const newState = { ...stateWithIam, _updated: true };
      mockedStateManager.setResource.mockReturnValue(newState);

      await updateResource(mockContext, fnWithUpdatedPolicies, stateWithIam);

      expect(mockedRamOperations.updateManagedPolicies).toHaveBeenCalledWith(
        'test-app-test-service-default-fc-role',
        ['AliyunOSSFullAccess', 'AliyunLogFullAccess'],
      );
    });
  });

  describe('deleteResource with external role', () => {
    it('should not delete external roles during destroy', async () => {
      const stateWithExternalRole: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: {
              ...mockDefinition,
              iam: { role: 'acs:ram::123456789012:role/external-role' },
            },
            instances: [
              {
                sid: 'si:aliyun:fc3:default:test-function',
                id: 'test-function',
                type: 'ALIYUN_FC3_FUNCTION',
              },
              {
                sid: 'si:aliyun:ram:default:external-role',
                id: 'acs:ram::123456789012:role/external-role',
                roleArn: 'acs:ram::123456789012:role/external-role',
                type: 'ALIYUN_RAM_ROLE',
                external: true,
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
          },
        },
      };

      mockedFc3Operations.deleteFunction.mockResolvedValue(undefined);
      mockedStateManager.removeResource.mockReturnValue(initialState);

      const result = await deleteResource(
        mockContext,
        'test-function',
        'functions.test_fn',
        stateWithExternalRole,
      );

      expect(mockedFc3Operations.deleteFunction).toHaveBeenCalledWith('test-function');
      // External role should NOT be deleted
      expect(mockedRamOperations.deleteRole).not.toHaveBeenCalled();
      expect(result).toEqual(initialState);
    });
  });

  describe('deriveFc3ExecutionStatements', () => {
    it('yields only fc+log statements for a bare function', () => {
      const statements = deriveFc3ExecutionStatements(testFunction, mockContext);

      expect(statements).toHaveLength(2);
      expect(statements[0]).toEqual({
        effect: 'Allow',
        action: ['fc:InvokeFunction'],
        resource: ['acs:fc:cn-hangzhou:123456789012:functions/test-function'],
      });
      expect(statements[1].effect).toBe('Allow');
      expect(statements[1].action).toEqual([
        'log:PostLogStoreLogs',
        'log:CreateLogStore',
        'log:GetLogStore',
        'log:ListShards',
        'log:GetCursorOrData',
      ]);
      expect(statements[1].resource).toEqual(['*']);
    });

    it('scopes the log resource when logConfig and accountId are known', () => {
      const statements = deriveFc3ExecutionStatements(testFunction, mockContext, {
        project: 'test-sls',
        logstore: 'test-logstore',
      });

      expect(statements[1].resource).toEqual([
        'acs:log:cn-hangzhou:123456789012:project/test-sls/logstore/test-logstore',
      ]);
    });

    it('scopes fc:InvokeFunction to the function ARN plus external backend ARNs (issue #228)', () => {
      const contextWithExternals: Context = {
        ...mockContext,
        iac: {
          ...(mockContext.iac ?? {}),
          functions: [testFunction],
          events: [
            {
              key: 'api_gateway',
              name: 'test-api',
              type: 'API_GATEWAY',
              triggers: [
                { method: 'GET', path: '/own', backend: '${functions.test_fn}' },
                { method: 'POST', path: '/ext1', backend: 'external-deployed-fn' },
                { method: 'PUT', path: '/ext2', backend: 'another-external-fn' },
              ],
            },
          ],
        },
      } as Context;

      const statements = deriveFc3ExecutionStatements(testFunction, contextWithExternals);

      expect(statements[0].resource).toEqual([
        'acs:fc:cn-hangzhou:123456789012:functions/test-function',
        'acs:fc:cn-hangzhou:123456789012:functions/external-deployed-fn',
        'acs:fc:cn-hangzhou:123456789012:functions/another-external-fn',
      ]);
    });

    it('falls back to resource * for fc:InvokeFunction when accountId is unknown', () => {
      const contextWithoutAccount: Context = { ...mockContext, accountId: undefined };

      const statements = deriveFc3ExecutionStatements(testFunction, contextWithoutAccount);

      expect(statements[0].resource).toEqual(['*']);
    });

    it('adds ecs/vpc statements when fn.network is present', () => {
      const fnWithNetwork = {
        ...testFunction,
        network: {
          vpc_id: 'vpc-123',
          subnet_ids: ['vsw-123'],
          security_group: { name: 'sg', ingress: [] as string[], egress: [] as string[] },
        },
      };

      const statements = deriveFc3ExecutionStatements(fnWithNetwork, mockContext);
      const actions = statements.flatMap((s) => s.action);

      expect(actions).toContain('ecs:CreateNetworkInterface');
      expect(actions).toContain('ecs:DeleteNetworkInterface');
      expect(actions).toContain('ecs:DescribeNetworkInterfaces');
      expect(actions).toContain('ecs:CreateNetworkInterfacePermission');
      expect(actions).toContain('ecs:DescribeNetworkInterfacePermissions');
      expect(actions).toContain('ecs:DeleteNetworkInterfacePermission');
      expect(actions).toContain('vpc:DescribeVSwitchAttributes');
    });

    it('adds nas statements when fn.storage.nas is present', () => {
      const fnWithNas = {
        ...testFunction,
        network: {
          vpc_id: 'vpc-123',
          subnet_ids: ['vsw-123'],
          security_group: { name: 'sg', ingress: [] as string[], egress: [] as string[] },
        },
        storage: {
          nas: [
            {
              storage_class: NasStorageClassEnum.STANDARD_CAPACITY,
              mount_path: '/mnt/data',
            },
          ],
        },
      };

      const statements = deriveFc3ExecutionStatements(fnWithNas, mockContext);

      expect(statements.some((s) => s.action.includes('nas:*'))).toBe(true);
    });
  });

  describe('per-function execution role naming', () => {
    it('creates a per-function role named with the function key on new deployment', async () => {
      mockedFc3Operations.getFunction.mockResolvedValueOnce(mockFunctionInfo);
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      const readyState = { ...initialState, _ready: true };
      mockedStateManager.setResource.mockReturnValue(readyState);
      mockedRamOperations.createRole.mockResolvedValue({
        roleName: 'test-app-test-service-default-cn-hangzhou-test-fn-role',
        arn: 'acs:ram::123456789012:role/test-app-test-service-default-cn-hangzhou-test-fn-role',
      });

      await createResource(mockContext, testFunction, initialState);

      expect(mockedRamOperations.createRole).toHaveBeenCalledWith(
        'test-app-test-service-default-cn-hangzhou-test-fn-role',
        ['fc.aliyuncs.com'],
        undefined,
        undefined,
        undefined,
        expect.any(Array),
      );
      expect(mockedFc3Operations.createFunction).toHaveBeenCalledWith(
        expect.objectContaining({
          role: 'acs:ram::123456789012:role/test-app-test-service-default-cn-hangzhou-test-fn-role',
        }),
        'test.zip',
        undefined,
      );
    });

    it('reuses the existing role id on redeploy without recreating the role', async () => {
      const taintedStateWithLegacyRole: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [
              {
                sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
                roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
                id: 'test-app-test-service-default-fc-role',
                type: 'ALIYUN_RAM_ROLE',
                roleName: 'test-app-test-service-default-fc-role',
              },
            ],
            lastUpdated: '2025-01-01T00:00:00Z',
            status: 'tainted',
          },
        },
      };
      mockedFc3Operations.createFunction.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue(taintedStateWithLegacyRole);

      await createResource(mockContext, testFunction, taintedStateWithLegacyRole);

      expect(mockedRamOperations.createRole).not.toHaveBeenCalled();
      expect(mockedRamOperations.updateRoleTrustPolicy).toHaveBeenCalledWith(
        'test-app-test-service-default-fc-role',
        ['fc.aliyuncs.com'],
      );
      expect(mockedRamOperations.updateExecutionPolicyDocument).toHaveBeenCalledWith(
        'test-app-test-service-default-fc-role',
        expect.stringContaining('fc:InvokeFunction'),
      );
    });
  });

  describe('updateResource policy propagation', () => {
    const stateWithRamRole = (): StateFile => ({
      ...initialState,
      resources: {
        'functions.test_fn': {
          mode: 'managed',
          region: 'cn-hangzhou',
          definition: mockDefinition,
          instances: [
            {
              sid: 'si:aliyun:ram:default:test-app-test-service-default-fc-role',
              roleArn: 'acs:ram::123456789012:role/test-app-test-service-default-fc-role',
              id: 'test-app-test-service-default-fc-role',
              type: 'ALIYUN_RAM_ROLE',
            },
            {
              sid: 'si:aliyun:fc3:default:test-function',
              id: 'test-function',
              type: 'ALIYUN_FC3_FUNCTION',
            },
          ],
          lastUpdated: '2025-01-01T00:00:00Z',
        },
      },
    });

    it('propagates the derived execution policy document on redeploy', async () => {
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue({ ...stateWithRamRole(), _updated: true });

      await updateResource(mockContext, testFunction, stateWithRamRole());

      expect(mockedRamOperations.updateRoleTrustPolicy).toHaveBeenCalledWith(
        'test-app-test-service-default-fc-role',
        ['fc.aliyuncs.com'],
      );
      expect(mockedRamOperations.updateExecutionPolicyDocument).toHaveBeenCalledWith(
        'test-app-test-service-default-fc-role',
        expect.stringContaining('fc:InvokeFunction'),
      );
    });

    it('merges custom statements after the derived baseline in the propagated document', async () => {
      const fnWithCustomStatements = {
        ...testFunction,
        iam: {
          role: {
            statements: [{ effect: 'Allow' as const, action: ['oss:GetObject'], resource: ['*'] }],
          },
        },
      };
      mockedFc3Operations.updateFunctionConfiguration.mockResolvedValue(undefined);
      mockedFc3Operations.updateFunctionCode.mockResolvedValue(undefined);
      mockedStateManager.setResource.mockReturnValue({ ...stateWithRamRole(), _updated: true });

      await updateResource(mockContext, fnWithCustomStatements, stateWithRamRole());

      const docArg = mockedRamOperations.updateExecutionPolicyDocument.mock.calls[0][1] as string;
      const parsed = JSON.parse(docArg) as { Statement: Array<{ Action: string[] }> };
      expect(parsed.Statement.some((s) => s.Action.includes('oss:GetObject'))).toBe(true);
    });
  });

  describe('role reconciliation on update (issue #234)', () => {
    const readyResourceState = (overrides: {
      definition?: Record<string, unknown>;
      instances?: Array<{ sid: string; id: string; type: string; roleArn?: string }>;
      status?: 'ready' | 'tainted';
    }): StateFile => ({
      ...initialState,
      resources: {
        'functions.test_fn': {
          mode: 'managed',
          region: 'cn-hangzhou',
          definition: overrides.definition ?? mockDefinition,
          instances: overrides.instances ?? [],
          lastUpdated: '2025-01-01T00:00:00Z',
          status: overrides.status ?? 'ready',
        },
      },
    });

    const roleInstance = (id: string, roleArn?: string) => ({
      sid: `si:aliyun:ram:default:${id}`,
      id,
      type: 'ALIYUN_RAM_ROLE',
      roleArn: roleArn ?? `acs:ram::123456789012:role/${id}`,
    });

    it('recreates the recorded role when the provider lost it and rebinds the function', async () => {
      const recordedRole = roleInstance('legacy-role');
      const state = readyResourceState({ instances: [recordedRole] });
      mockedRamOperations.getRole.mockResolvedValue(null);
      mockedRamOperations.createRole.mockResolvedValue({
        roleName: 'legacy-role',
        arn: 'acs:ram::123456789012:role/legacy-role',
      });
      mockedStateManager.setResource.mockReturnValue({ ...initialState, _saved: true });

      await updateResource(mockContext, testFunction, state);

      expect(mockedRamOperations.createRole).toHaveBeenCalledWith(
        'legacy-role',
        ['fc.aliyuncs.com'],
        undefined,
        undefined,
        undefined,
        expect.any(Array),
      );
      // role is not part of extractFc3Definition — recreation must force the binding update
      expect(mockedFc3Operations.updateFunctionConfiguration).toHaveBeenCalledWith(
        expect.objectContaining({ role: 'acs:ram::123456789012:role/legacy-role' }),
      );
      const savedResourceState = (mockedStateManager.setResource as jest.Mock).mock.calls.at(
        -1,
      )?.[2];
      const savedRamInstances = (savedResourceState?.instances ?? []).filter(
        (i: { type?: string }) => i.type === 'ALIYUN_RAM_ROLE',
      );
      expect(savedRamInstances).toHaveLength(1);
      expect(savedRamInstances[0]).toMatchObject({ id: 'legacy-role' });
    });

    it('creates and binds the managed role when iam.role is declared but no instance is recorded', async () => {
      const statements = [{ effect: 'Allow' as const, action: ['oss:PutObject'], resource: ['*'] }];
      const fnWithIam: FunctionDomain = { ...testFunction, iam: { role: { statements } } };
      const state = readyResourceState({
        definition: { ...mockDefinition, iam: { role: { statements } } },
        instances: [],
      });
      const roleName = buildFunctionRoleName(
        'test-app-test-service',
        'default',
        'cn-hangzhou',
        'test_fn',
      );
      mockedRamOperations.createRole.mockResolvedValue({
        roleName,
        arn: `acs:ram::123456789012:role/${roleName}`,
      });
      mockedStateManager.setResource.mockReturnValue({ ...initialState, _saved: true });

      await updateResource(mockContext, fnWithIam, state);

      expect(mockedRamOperations.createRole).toHaveBeenCalledWith(
        roleName,
        ['fc.aliyuncs.com'],
        undefined,
        statements,
        undefined,
        expect.any(Array),
      );
      expect(mockedFc3Operations.updateFunctionConfiguration).toHaveBeenCalledWith(
        expect.objectContaining({ role: `acs:ram::123456789012:role/${roleName}` }),
      );
      const savedResourceState = (mockedStateManager.setResource as jest.Mock).mock.calls.at(
        -1,
      )?.[2];
      const savedRamInstances = (savedResourceState?.instances ?? []).filter(
        (i: { type?: string }) => i.type === 'ALIYUN_RAM_ROLE',
      );
      expect(savedRamInstances).toHaveLength(1);
      expect(savedRamInstances[0]).toMatchObject({ id: roleName });
    });

    it('recreates the lost role exactly once even when other dependents are missing too', async () => {
      const recordedRole = roleInstance('legacy-role');
      const state = readyResourceState({ instances: [recordedRole] });
      const fnWithNetwork = {
        ...testFunction,
        network: {
          vpc_id: 'vpc-123',
          subnet_ids: ['vsw-123'],
          security_group: {
            name: 'test-sg',
            ingress: [] as string[],
            egress: [] as string[],
          },
        },
      };
      mockedRamOperations.getRole.mockResolvedValue(null);
      mockedRamOperations.createRole.mockResolvedValue({
        roleName: 'legacy-role',
        arn: 'acs:ram::123456789012:role/legacy-role',
      });
      mockedStateManager.setResource.mockReturnValue({ ...initialState, _saved: true });

      await updateResource(mockContext, fnWithNetwork, state);

      expect(mockedRamOperations.createRole).toHaveBeenCalledTimes(1);
      expect(mockedEcsOperations.createSecurityGroup).toHaveBeenCalledTimes(1);
      expect(mockedFc3Operations.updateFunctionConfiguration).toHaveBeenCalledWith(
        expect.objectContaining({ role: 'acs:ram::123456789012:role/legacy-role' }),
      );
    });
  });

  describe('role reconciliation during createResource retry (issue #234)', () => {
    it('recreates a recorded role that the provider lost instead of failing on trust updates', async () => {
      const recordedRole = {
        sid: 'si:aliyun:ram:default:legacy-role',
        id: 'legacy-role',
        type: 'ALIYUN_RAM_ROLE',
        roleArn: 'acs:ram::123456789012:role/legacy-role',
      };
      const taintedState: StateFile = {
        ...initialState,
        resources: {
          'functions.test_fn': {
            mode: 'managed',
            region: 'cn-hangzhou',
            definition: mockDefinition,
            instances: [recordedRole],
            lastUpdated: '2025-01-01T00:00:00Z',
            status: 'tainted',
          },
        },
      };
      mockedRamOperations.getRole.mockResolvedValue(null);
      mockedRamOperations.createRole.mockResolvedValue({
        roleName: 'legacy-role',
        arn: 'acs:ram::123456789012:role/legacy-role',
      });
      mockedStateManager.setResource.mockReturnValue({ ...taintedState, _saved: true });

      await createResource(mockContext, testFunction, taintedState);

      expect(mockedRamOperations.createRole).toHaveBeenCalledWith(
        'legacy-role',
        ['fc.aliyuncs.com'],
        undefined,
        undefined,
        undefined,
        expect.any(Array),
      );
      expect(mockedRamOperations.updateRoleTrustPolicy).not.toHaveBeenCalled();
    });
  });
});
