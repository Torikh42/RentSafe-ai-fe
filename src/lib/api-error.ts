import {
  ApiError,
  ApiTransportError,
  parseApiErrorBody,
  type ApiErrorBody,
} from '@/lib/errors';

export type FieldErrorMap = Record<string, string>;

const GENERIC_MESSAGE = 'Something went wrong. Please try again.';
const VALIDATION_MESSAGE =
  'Some fields are invalid. Review the highlighted fields.';

const SAFE_ERROR_MESSAGES = new Map<string, string>([
  ['UNAUTHORIZED', 'Your session has expired. Sign in again to continue.'],
  ['FORBIDDEN', 'You do not have permission to perform this action.'],
  ['CONFLICT', 'This action conflicts with an existing record.'],
  ['ROUTE_NOT_FOUND', 'The requested resource could not be found.'],
  ['INTERNAL_SERVER_ERROR', 'A server error occurred. Please try again later.'],
]);

const UUID_RE =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/g;

function redactClientCopy(input: string): string {
  return input.replace(EMAIL_RE, '[redacted]').replace(UUID_RE, '[redacted]');
}

function extractBody(cause: unknown): ApiErrorBody | null {
  if (cause instanceof ApiError && cause.body) {
    return cause.body;
  }
  if (cause instanceof Error && 'body' in cause) {
    return parseApiErrorBody((cause as { body?: unknown }).body);
  }
  return parseApiErrorBody(cause);
}

function toFieldMessage(raw?: string): string {
  const msg = (raw ?? '').toLowerCase();
  if (!msg) return 'Invalid value.';
  if (
    msg.includes('received undefined') ||
    msg.includes('received null') ||
    msg.includes('required')
  ) {
    return 'This field is required.';
  }
  if (msg.includes('email')) return 'Enter a valid email address.';
  if (msg.includes('url')) return 'Enter a valid URL.';
  if (
    msg.includes('at least') ||
    msg.includes('too small') ||
    msg.includes('minimum')
  ) {
    return 'This value is too short.';
  }
  if (
    msg.includes('at most') ||
    msg.includes('too big') ||
    msg.includes('maximum')
  ) {
    return 'This value is too long.';
  }
  return 'Invalid value.';
}

export function getApiErrorCode(cause: unknown): string | undefined {
  if (cause instanceof ApiError && cause.code) return cause.code;
  return extractBody(cause)?.code;
}

export function getApiErrorMessage(cause: unknown): string {
  if (cause instanceof ApiTransportError) {
    return cause.message;
  }

  const payload = extractBody(cause);
  if (payload?.errors && payload.errors.length > 0) {
    return VALIDATION_MESSAGE;
  }

  const code = getApiErrorCode(cause);
  if (code) {
    const mapped = SAFE_ERROR_MESSAGES.get(code);
    if (mapped) return mapped;
  }

  if (payload) {
    const candidate = payload.detail || payload.message || payload.error;
    if (candidate) return redactClientCopy(candidate);
  }

  if (cause instanceof ApiError && cause.message) {
    return redactClientCopy(cause.message);
  }

  if (cause instanceof Error && cause.message) {
    return redactClientCopy(cause.message);
  }

  return GENERIC_MESSAGE;
}

export function getFieldErrors(cause: unknown): FieldErrorMap {
  const payload = extractBody(cause);
  if (!payload?.errors || payload.errors.length === 0) {
    return {};
  }

  const fieldErrors: FieldErrorMap = {};
  for (const issue of payload.errors) {
    const leaf = issue.path?.at(-1);
    if (typeof leaf === 'string' && !(leaf in fieldErrors)) {
      fieldErrors[leaf] = toFieldMessage(issue.message);
    }
  }
  return fieldErrors;
}
