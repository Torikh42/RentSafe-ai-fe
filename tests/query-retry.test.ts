import { describe, expect, it } from 'bun:test';
import { ApiError, ApiTransportError } from '../src/lib/errors';
import { shouldRetryQuery } from '../src/lib/query-retry';

describe('shouldRetryQuery', () => {
  it('never retries deterministic 4xx or 500 ApiError responses', () => {
    for (const status of [400, 401, 403, 404, 409, 422, 429, 500]) {
      expect(
        shouldRetryQuery(0, new ApiError(`HTTP ${status}`, { status }))
      ).toBe(false);
    }
  });

  it('retries transient gateway errors once', () => {
    for (const status of [502, 503, 504]) {
      expect(
        shouldRetryQuery(0, new ApiError(`HTTP ${status}`, { status }))
      ).toBe(true);
      expect(
        shouldRetryQuery(1, new ApiError(`HTTP ${status}`, { status }))
      ).toBe(false);
    }
  });

  it('retries transport and network fetch errors once', () => {
    expect(shouldRetryQuery(0, new ApiTransportError())).toBe(true);
    expect(shouldRetryQuery(1, new ApiTransportError())).toBe(false);
    expect(shouldRetryQuery(0, new TypeError('Failed to fetch'))).toBe(true);
    expect(shouldRetryQuery(1, new TypeError('Failed to fetch'))).toBe(false);
  });

  it('never retries AbortError', () => {
    const abortError = new Error('Aborted');
    abortError.name = 'AbortError';
    expect(shouldRetryQuery(0, abortError)).toBe(false);
  });
});
