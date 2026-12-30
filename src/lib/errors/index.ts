export interface ApiValidationIssue {
  path?: Array<string | number>;
  message?: string;
}

export interface ApiErrorBody {
  success?: false;
  code?: string;
  message?: string;
  error?: string;
  detail?: string;
  errors?: ApiValidationIssue[];
  requestId?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseIssues(raw: unknown): ApiValidationIssue[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const issues: ApiValidationIssue[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const issue: ApiValidationIssue = {};
    if (Array.isArray(item.path)) {
      issue.path = item.path.filter(
        (seg): seg is string | number =>
          typeof seg === 'string' || typeof seg === 'number'
      );
    }
    if (typeof item.message === 'string') {
      issue.message = item.message;
    }
    issues.push(issue);
  }
  return issues;
}

export function parseApiErrorBody(input: unknown): ApiErrorBody | null {
  if (!isRecord(input)) return null;
  const body: ApiErrorBody = {};
  if (input.success === false) body.success = false;
  if (typeof input.code === 'string') body.code = input.code;
  if (typeof input.message === 'string') body.message = input.message;
  if (typeof input.error === 'string') body.error = input.error;
  if (typeof input.detail === 'string') body.detail = input.detail;
  if (typeof input.requestId === 'string') body.requestId = input.requestId;
  const issues = parseIssues(input.errors);
  if (issues) body.errors = issues;
  return body;
}

export interface ApiErrorOptions {
  status: number;
  code?: string;
  requestId?: string;
  body?: ApiErrorBody | null;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly requestId?: string;
  readonly body?: ApiErrorBody | null;

  constructor(message: string, options: ApiErrorOptions) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status;
    this.code = options.code;
    this.requestId = options.requestId;
    this.body = options.body;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static fromResponse(error: unknown, response?: Response): ApiError {
    if (error instanceof ApiError) return error;
    const parsed = parseApiErrorBody(error);
    const message = parsed?.error || parsed?.message || 'An error occurred';
    const requestId =
      response?.headers.get('x-request-id') ?? parsed?.requestId ?? undefined;
    return new ApiError(message, {
      status: response?.status ?? 500,
      code: parsed?.code,
      requestId,
      body: parsed,
    });
  }
}

export function isAbortError(cause: unknown): boolean {
  return cause instanceof Error && cause.name === 'AbortError';
}

export class ApiTransportError extends Error {
  constructor(
    message = 'Network request failed. Check your connection and try again.'
  ) {
    super(message);
    this.name = 'ApiTransportError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
