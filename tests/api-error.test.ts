import { describe, expect, it } from 'bun:test';
import {
  getApiErrorCode,
  getApiErrorMessage,
  getFieldErrors,
} from '../src/lib/api-error';
import {
  ApiError,
  ApiTransportError,
  parseApiErrorBody,
} from '../src/lib/errors';

describe('FE ApiError and error extraction helpers', () => {
  it('parses structured backend error payloads and ignores primitives', () => {
    expect(parseApiErrorBody('invalid')).toBeNull();
    expect(
      parseApiErrorBody({
        success: false,
        code: 'CONFLICT',
        message: 'Resource already exists',
        requestId: 'req-123',
        errors: [{ path: ['body', 'reason'], message: 'Too small' }],
      })
    ).toEqual({
      success: false,
      code: 'CONFLICT',
      message: 'Resource already exists',
      requestId: 'req-123',
      errors: [{ path: ['body', 'reason'], message: 'Too small' }],
    });
  });

  it('maps known error codes, transport failures, and validation summaries', () => {
    const authErr = new ApiError('Raw auth error', {
      status: 401,
      code: 'UNAUTHORIZED',
      requestId: 'req-1',
    });
    expect(getApiErrorCode(authErr)).toBe('UNAUTHORIZED');
    expect(getApiErrorMessage(authErr)).toBe(
      'Your session has expired. Sign in again to continue.'
    );

    const transportErr = new ApiTransportError();
    expect(getApiErrorMessage(transportErr)).toContain(
      'Network request failed'
    );

    const validationErr = new ApiError('Validation failed', {
      status: 400,
      code: 'VALIDATION_ERROR',
      body: {
        success: false,
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        errors: [{ path: ['deductionAmount'], message: 'Required' }],
      },
    });
    expect(getApiErrorMessage(validationErr)).toBe(
      'Some fields are invalid. Review the highlighted fields.'
    );
  });

  it('redacts leaked UUIDs and emails from fallback error messages', () => {
    const leaked = new ApiError(
      'Contract 550e8400-e29b-41d4-a716-446655440000 for owner@example.com failed',
      { status: 500 }
    );
    const msg = getApiErrorMessage(leaked);
    expect(msg).not.toContain('550e8400-e29b-41d4-a716-446655440000');
    expect(msg).not.toContain('owner@example.com');
    expect(msg).toContain('[redacted]');
  });

  it('extracts field-level validation errors keyed by leaf path', () => {
    const err = new ApiError('Validation failed', {
      status: 400,
      code: 'VALIDATION_ERROR',
      body: {
        errors: [
          { path: ['deductionAmount'], message: 'Required' },
          { path: ['body', 'reason'], message: 'Must contain at least 10' },
          { path: ['email'], message: 'Invalid email' },
        ],
      },
    });
    expect(getFieldErrors(err)).toEqual({
      deductionAmount: 'This field is required.',
      reason: 'This value is too short.',
      email: 'Enter a valid email address.',
    });
  });
});
