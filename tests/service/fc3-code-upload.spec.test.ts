import type OSS from 'ali-oss';
import JSZip from 'jszip';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { deploy } from '../../src/commands/deploy';
import { createAliyunClient } from '../../src/common/aliyunClient';
import { createOssOperations } from '../../src/common/aliyunClient/ossOperations';
import { FC3_CODE_INLINE_SIZE_LIMIT } from '../../src/common/constants';
import { clearContext } from '../../src/common/context';
import { getLockPath } from '../../src/common/lockManager';
import { getStatePath } from '../../src/common/stateManager';
import type { StateFile } from '../../src/types';
import { createMockAliyunClient } from './mockCloudClient';
import { cleanScopedState, readScopedState } from './scopedState';

jest.mock('../../src/common/aliyunClient', () => ({ createAliyunClient: jest.fn() }));
jest.mock('../../src/common/imsClient', () => ({
  getIamInfo: jest.fn().mockResolvedValue({ accountId: '123456789012', userId: 'test' }),
}));

describe('FC3 code deployment through OSS', () => {
  const app = 'fc3-upload-test';
  const service = 'api';
  const region = 'cn-hangzhou';
  const bucket = 'si-bootstrap-artifacts-cn-hangzhou';
  const statePath = getStatePath(app, service);
  const readFunction = async () => {
    const state = await readScopedState<StateFile>(app, service, 'dev', region);
    return state.resources['functions.api'];
  };
  const expectUnlocked = async () => {
    await expect(fs.access(getLockPath(statePath))).rejects.toMatchObject({ code: 'ENOENT' });
  };
  let directory: string;
  let archive: string;
  let client: ReturnType<typeof createMockAliyunClient>;
  const multipartUpload = jest.fn();
  const abortMultipartUpload = jest.fn();
  const getBucket = jest.fn();
  const runDeploy = () =>
    deploy({
      location: path.join(directory, 'serverlessinsight.yml'),
      stage: 'dev',
      region,
      provider: 'aliyun',
      autoApprove: true,
    });
  const writeArchive = async (large: boolean) => {
    const zip = new JSZip().file('index.js', `exports.handler = () => ${large ? 2 : 1};`);
    // A sparse prefix exercises the real archive size check without a large fixture.
    await fs.writeFile(archive, '');
    if (large) await fs.truncate(archive, FC3_CODE_INLINE_SIZE_LIMIT);
    await fs.appendFile(archive, await zip.generateAsync({ type: 'nodebuffer' }));
  };

  beforeEach(async () => {
    await cleanScopedState(app, service);
    directory = await fs.mkdtemp(path.join(os.tmpdir(), 'si-fc3-upload-'));
    archive = path.join(directory, 'function.zip');
    await fs.writeFile(
      path.join(directory, 'serverlessinsight.yml'),
      `version: 0.0.1
app: ${app}
service: ${service}
provider: { name: aliyun, region: ${region} }
backend:
  state_manager: { type: LOCAL }
functions:
  api:
    name: synthetic-fn
    iam:
      role: 'acs:ram::123456789012:role/example'
    code:
      runtime: nodejs20
      handler: index.handler
      path: ${JSON.stringify(archive)}
`,
    );
    client = createMockAliyunClient();
    getBucket.mockReset().mockResolvedValue({ name: bucket });
    multipartUpload.mockReset();
    abortMultipartUpload.mockReset().mockResolvedValue({});
    const sdk = { useBucket: jest.fn(), multipartUpload, abortMultipartUpload };
    const { putFile } = createOssOperations(sdk as unknown as OSS, region);
    jest.mocked(createAliyunClient).mockReturnValue({
      ...client,
      oss: { ...client.oss, getBucket, putFile },
    } as unknown as ReturnType<typeof createAliyunClient>);
  });

  afterEach(async () => {
    clearContext();
    await cleanScopedState(app, service);
    await fs.rm(directory, { recursive: true, force: true });
  });

  it('aborts a denied create, then resumes a partial transfer on the next deploy before creating FC3', async () => {
    await writeArchive(true);
    getBucket.mockResolvedValueOnce(null);
    const checkpoint = { uploadId: 'retry', doneParts: [{ number: 1, etag: 'first' }] };
    multipartUpload
      .mockImplementationOnce(async (_key, _file, options) => {
        options.progress(0, { uploadId: 'denied', doneParts: [] });
        throw { status: 403, message: 'https://example.com/?Signature=secret' };
      })
      .mockImplementationOnce(async (_key, _file, options) => {
        options.progress(0.25, checkpoint);
        throw { status: 503 };
      })
      .mockImplementationOnce(async (_key, _file, options) => {
        expect(client.fc3.createFunction).not.toHaveBeenCalled();
        expect(options.checkpoint).toEqual(checkpoint);
        options.progress(1, null);
      });

    await expect(runDeploy()).rejects.toThrow(/^(?!.*secret).*OSS denied access/);
    expect(client.oss.createBucket).toHaveBeenCalledWith({ bucketName: bucket });
    expect(multipartUpload).toHaveBeenCalledTimes(1);
    expect(abortMultipartUpload).toHaveBeenCalledWith(
      expect.any(String),
      'denied',
      expect.anything(),
    );
    expect(client.fc3.createFunction).not.toHaveBeenCalled();
    await expectUnlocked();

    await runDeploy();
    const saved = await readFunction();
    expect(saved.status).toBe('ready');
    expect(client.oss.createBucket).toHaveBeenCalledTimes(1);
    expect(multipartUpload.mock.calls[1][2].checkpoint).toBeUndefined();
    expect(abortMultipartUpload).toHaveBeenCalledTimes(1);
    expect(client.fc3.createFunction).toHaveBeenCalledWith(expect.anything(), archive, {
      ossBucketName: bucket,
      ossObjectName: `fc3-code/synthetic-fn/${saved.definition.codeHash}.zip`,
    });
    await expectUnlocked();
  });

  it('keeps the inline deployment intact on timeout exhaustion, then updates once and converges', async () => {
    await writeArchive(false);
    await runDeploy();
    expect(client.fc3.createFunction).toHaveBeenCalledWith(expect.anything(), archive, undefined);
    expect(getBucket).not.toHaveBeenCalled();
    const original = await readFunction();

    await writeArchive(true);
    multipartUpload.mockImplementation(async (_key, _file, options) => {
      options.progress(0.5, { uploadId: 'interrupted', doneParts: [{ number: 1, etag: 'one' }] });
      throw { name: 'ResponseTimeoutError' };
    });
    await expect(runDeploy()).rejects.toThrow(/attempt 4.*timed out/);
    expect(multipartUpload).toHaveBeenCalledTimes(4);
    expect(abortMultipartUpload).toHaveBeenCalledTimes(1);
    expect(client.fc3.updateFunctionCode).not.toHaveBeenCalled();
    expect(await readFunction()).toEqual(original);
    await expectUnlocked();

    multipartUpload.mockResolvedValueOnce({});
    await runDeploy();
    const saved = await readFunction();
    expect(saved.definition.codeHash).not.toEqual(original.definition.codeHash);
    const key = `fc3-code/synthetic-fn/${saved.definition.codeHash}.zip`;
    expect(multipartUpload).toHaveBeenLastCalledWith(
      key,
      archive,
      expect.objectContaining({ checkpoint: undefined }),
    );
    expect(client.fc3.updateFunctionCode).toHaveBeenCalledWith('synthetic-fn', archive, {
      ossBucketName: bucket,
      ossObjectName: key,
    });
    await runDeploy();
    expect(multipartUpload).toHaveBeenCalledTimes(5);
    expect(client.fc3.updateFunctionCode).toHaveBeenCalledTimes(1);
    await expectUnlocked();
  });
});
