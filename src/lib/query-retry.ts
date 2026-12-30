import { ApiError, ApiTransportError } from '@/lib/errors';

const MAX_TRANSPORT_RETRIES = 1;
const TRANSIENT_GATEWAY_STATUSES = new Set([502, 503, 504]);

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

export function isTransientTransportError(error: unknown): boolean {
  if (isAbortError(error)) return false;
  if (error instanceof ApiTransportError || error instanceof TypeError) {
    return true;
  }
  if (error instanceof ApiError) {
    return (
      TRANSIENT_GATEWAY_STATUSES.has(error.status) ||
      (error.status >= 520 && error.status <= 526)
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
