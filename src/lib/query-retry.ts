import { ApiError, ApiTransportError, isAbortError } from '@/lib/errors';

const MAX_TRANSPORT_RETRIES = 1;
const TRANSIENT_GATEWAY_STATUSES = new Set([502, 503, 504]);
const CF_ORIGIN_ERROR_MIN = 520;
const CF_ORIGIN_ERROR_MAX = 526;

export function isTransientTransportError(error: unknown): boolean {
  if (isAbortError(error)) return false;
  if (error instanceof ApiTransportError || error instanceof TypeError) {
    return true;
  }
  if (error instanceof ApiError) {
    return (
      TRANSIENT_GATEWAY_STATUSES.has(error.status) ||
      (error.status >= CF_ORIGIN_ERROR_MIN &&
        error.status <= CF_ORIGIN_ERROR_MAX)
    );
  }
  return false;
}

export function shouldRetryQuery(
  failureCount: number,
  error: unknown
): boolean {
  if (failureCount >= MAX_TRANSPORT_RETRIES) return false;
  return isTransientTransportError(error);
}
