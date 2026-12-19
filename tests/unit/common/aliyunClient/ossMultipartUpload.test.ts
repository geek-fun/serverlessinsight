import type OSS from 'ali-oss';

import { createOssOperations } from '../../../../src/common/aliyunClient/ossOperations';
import { logger } from '../../../../src/common/logger';
import { sleep } from '../../../../src/common/retryUtils';
import { lang } from '../../../../src/lang';

jest.mock('../../../../src/common/logger', () => ({
  logger: { info: jest.fn(), warn: jest.fn() },
}));
jest.mock('../../../../src/common/retryUtils', () => ({ sleep: jest.fn() }));

describe('OSS multipart code upload', () => {
  const objectKey = 'fc3-code/example/abcdef.zip';
  const file = '/tmp/example.zip';
  const sdk = {
    useBucket: jest.fn(),
    put: jest.fn(),
    multipartUpload: jest.fn(),
    abortMultipartUpload: jest.fn(),
  };
  const oss = createOssOperations(sdk as unknown as OSS, 'cn-hangzhou');
  const upload = () => oss.putFile('example-bucket', objectKey, file, { multipart: true });
  const checkpoint: OSS.Checkpoint = {
    name: objectKey,
    file,
    fileSize: 128 * 1024 * 1024,
    partSize: 4 * 1024 * 1024,
    uploadId: 'private-id',
    doneParts: [{ number: 1, etag: 'part-one' }],
  };

  beforeEach(() => {
    jest.resetAllMocks();
    lang.setLocale('en-US');
  });

  it('resumes the latest checkpoint with bounded requests and throttles progress', async () => {
    const next = {
      ...checkpoint,
      doneParts: [...checkpoint.doneParts, { number: 2, etag: 'part-two' }],
    };
    sdk.multipartUpload
      .mockImplementationOnce(async (_key, _file, options) => {
        options.progress(0, { ...checkpoint, doneParts: [] });
        options.progress(0.25, checkpoint);
        throw { status: 503 };
      })
      .mockImplementationOnce(async (_key, _file, options) => {
        options.progress(0.3, next);
        throw { code: 'ECONNRESET' };
      })
      .mockImplementationOnce(async (_key, _file, options) => {
        options.progress(0.95, next);
        options.progress(1, null);
      });

    await upload();

    expect(sdk.useBucket).toHaveBeenCalledWith('example-bucket');
    expect(sdk.put).not.toHaveBeenCalled();
    expect(sdk.multipartUpload).toHaveBeenCalledTimes(3);
    expect(sdk.multipartUpload.mock.calls.map(([, , options]) => options.checkpoint)).toEqual([
      undefined,
      checkpoint,
      next,
    ]);
    sdk.multipartUpload.mock.calls.forEach(([name, path, options]) => {
      expect([name, path]).toEqual([objectKey, file]);
      expect(options).toMatchObject({ timeout: 120_000, partSize: 4 * 1024 * 1024, parallel: 1 });
    });
    expect(jest.mocked(logger.info).mock.calls).toEqual([
      [expect.stringContaining('25%')],
      [expect.stringContaining('95%')],
    ]);
    expect(sdk.abortMultipartUpload).not.toHaveBeenCalled();
  });

  it.each([
    { status: -1 },
    { status: -2 },
    { status: 408 },
    { statusCode: 429 },
    { status: 500 },
    { status: 502 },
    { status: 504 },
    { code: 'RequestTimeout', status: 400 },
    { code: 'ETIMEDOUT' },
    { name: 'ConnectionTimeoutError' },
    { code: 'SlowDown' },
    { code: 'EAI_AGAIN' },
  ])('retries a transient initialization error %j before a checkpoint exists', async (error) => {
    sdk.multipartUpload.mockRejectedValueOnce(error).mockResolvedValueOnce({});
    await upload();
    expect(sdk.multipartUpload).toHaveBeenCalledTimes(2);
    expect(sdk.multipartUpload.mock.calls[1][2].checkpoint).toBeUndefined();
    expect(sleep).toHaveBeenCalledWith(500);
    expect(sdk.abortMultipartUpload).not.toHaveBeenCalled();
  });

  it('stops after three retries, aborts once, and starts fresh on a subsequent deployment', async () => {
    const timeout = Object.assign(new Error('https://example.com/?Signature=secret'), {
      name: 'ResponseTimeoutError',
    });
    sdk.multipartUpload.mockImplementation(async (_key, _file, options) => {
      options.progress(0, checkpoint);
      throw timeout;
    });

    await expect(upload()).rejects.toThrow(/attempt 4.*timed out/);
    expect(sdk.multipartUpload).toHaveBeenCalledTimes(4);
    expect(jest.mocked(sleep).mock.calls).toEqual([[500], [1000], [2000]]);
    expect(logger.warn).toHaveBeenCalledTimes(3);
    expect(logger.warn).toHaveBeenLastCalledWith(
      expect.stringContaining('Retry 3 of 3 in 2000 ms'),
    );
    expect(JSON.stringify(jest.mocked(logger.warn).mock.calls)).not.toMatch(/secret|private-id/);
    expect(sdk.abortMultipartUpload).toHaveBeenCalledTimes(1);
    expect(sdk.abortMultipartUpload).toHaveBeenCalledWith(objectKey, checkpoint.uploadId, {
      timeout: 120_000,
    });

    sdk.multipartUpload.mockResolvedValueOnce({});
    await upload();
    expect(sdk.multipartUpload.mock.calls[4][2].checkpoint).toBeUndefined();
    expect(sdk.abortMultipartUpload).toHaveBeenCalledTimes(1);
  });

  it.each([
    { status: 401 },
    { status: 403 },
    { code: 'InvalidAccessKeyId' },
    { status: 400, code: 'InvalidArgument' },
    { statusCode: 404 },
    { code: 'ENOENT' },
    null,
  ])('fails immediately without an upload to abort for %j', async (error) => {
    sdk.multipartUpload.mockRejectedValueOnce(error);
    await expect(upload()).rejects.toThrow(/attempt 1/);
    expect(sdk.multipartUpload).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
    expect(sdk.abortMultipartUpload).not.toHaveBeenCalled();
  });

  it.each(['NoSuchUpload', 'AccessDenied'])(
    'protects the original error when abort returns %s',
    async (code) => {
      lang.setLocale('zh-CN');
      sdk.multipartUpload.mockImplementation(async (_key, _file, options) => {
        options.progress(0, checkpoint);
        throw { code: 'AccessDenied', message: 'https://example.com/?Signature=secret' };
      });
      sdk.abortMultipartUpload.mockRejectedValue({ code, message: 'secret' });

      await expect(upload()).rejects.toThrow(/^(?!.*secret).*OSS 拒绝访问/);
      expect(sdk.multipartUpload).toHaveBeenCalledTimes(1);
      expect(sdk.abortMultipartUpload).toHaveBeenCalledTimes(1);
      if (code === 'NoSuchUpload') {
        expect(logger.warn).not.toHaveBeenCalled();
      } else {
        expect(logger.warn).toHaveBeenCalledWith(
          expect.stringContaining('oss:AbortMultipartUpload'),
        );
        expect(JSON.stringify(jest.mocked(logger.warn).mock.calls)).not.toMatch(
          /secret|private-id/,
        );
      }
    },
  );
});
