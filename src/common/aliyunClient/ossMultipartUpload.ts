import type OSS from 'ali-oss';

import { lang } from '../../lang';
import { logger } from '../logger';
import { sleep } from '../retryUtils';

const REQUEST_TIMEOUT_MS = 120_000;
const RETRY_DELAYS_MS = [500, 1000, 2000];
const PART_SIZE = 4 * 1024 * 1024;

// SDK errors can contain signed request URLs and headers. Only report known causes.
const uploadFailure = (error: unknown) => {
  const err = error as {
    code?: string;
    name?: string;
    status?: number;
    statusCode?: number;
  } | null;
  const status = err?.status ?? err?.statusCode;
  const code = err?.code ?? err?.name ?? '';
  if (
    status === 401 ||
    status === 403 ||
    ['AccessDenied', 'SignatureDoesNotMatch', 'InvalidAccessKeyId'].includes(code)
  ) {
    return { retryable: false, reason: lang.__('OSS_UPLOAD_DENIED') };
  }
  if (
    status === -2 ||
    status === 408 ||
    [
      'ResponseTimeoutError',
      'ConnectionTimeoutError',
      'TimeoutError',
      'RequestTimeoutError',
      'RequestTimeout',
      'ETIMEDOUT',
    ].includes(code)
  ) {
    return { retryable: true, reason: lang.__('OSS_UPLOAD_TIMEOUT') };
  }
  if (
    status === -1 ||
    ['ECONNRESET', 'ECONNABORTED', 'EPIPE', 'EAI_AGAIN', 'ECONNREFUSED', 'ENETUNREACH'].includes(
      code,
    )
  ) {
    return { retryable: true, reason: lang.__('OSS_UPLOAD_NETWORK') };
  }
  if (
    [429, 500, 502, 503, 504].includes(status ?? 0) ||
    ['SlowDown', 'Throttling', 'InternalError', 'ServiceUnavailable'].includes(code)
  ) {
    return { retryable: true, reason: lang.__('OSS_UPLOAD_UNAVAILABLE') };
  }
  return { retryable: false, reason: lang.__('OSS_UPLOAD_INVALID') };
};

export const uploadMultipartFile = async (
  client: OSS,
  objectKey: string,
  filePath: string,
): Promise<void> => {
  let checkpoint: OSS.Checkpoint | undefined;
  let lastPercent = 0;
  const progress = (fraction: number, current?: OSS.Checkpoint | null) => {
    // Completion passes null. Keep the upload ID until the operation resolves.
    if (!current) return;
    checkpoint = current;
    const percent = Math.floor(fraction * 100);
    if (percent >= lastPercent + 10) {
      lastPercent = percent;
      logger.info(lang.__('OSS_UPLOAD_PROGRESS', { objectKey, percent: String(percent) }));
    }
  };

  const upload = async (attempt: number): Promise<void> => {
    try {
      await client.multipartUpload(objectKey, filePath, {
        // ali-oss rejects parallel uploads before the other parts settle. Keep the
        // checkpoint stable across retries and aborts by streaming one part at a time.
        parallel: 1,
        partSize: PART_SIZE,
        timeout: REQUEST_TIMEOUT_MS,
        checkpoint,
        progress,
      });
    } catch (error) {
      const { retryable, reason } = uploadFailure(error);
      const delay = RETRY_DELAYS_MS[attempt - 1];
      if (retryable && delay !== undefined) {
        logger.warn(
          lang.__('OSS_UPLOAD_RETRY', {
            objectKey,
            reason,
            delay: String(delay),
            retry: String(attempt),
            max: String(RETRY_DELAYS_MS.length),
          }),
        );
        await sleep(delay);
        return upload(attempt + 1);
      }

      if (checkpoint?.uploadId) {
        try {
          await client.abortMultipartUpload(objectKey, checkpoint.uploadId, {
            timeout: REQUEST_TIMEOUT_MS,
          });
        } catch (abortError) {
          if ((abortError as { code?: string } | null)?.code !== 'NoSuchUpload') {
            logger.warn(lang.__('OSS_UPLOAD_ABORT_FAILED', { objectKey }));
          }
        }
      }
      // eslint-disable-next-line preserve-caught-error -- SDK causes can expose signed requests.
      throw new Error(
        lang.__('OSS_UPLOAD_FAILED', { objectKey, reason, attempts: String(attempt) }),
      );
    }
  };

  await upload(1);
};
