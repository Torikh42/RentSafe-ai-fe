export interface ScrubbableRequest {
  url?: string;
  cookies?: unknown;
  data?: unknown;
  query_string?: unknown;
  headers?: Record<string, string>;
}

export interface ScrubbableEvent {
  message?: string;
  request?: ScrubbableRequest;
  user?: {
    id?: string | number;
    email?: string;
    username?: string;
    ip_address?: string | null;
    token?: string;
  };
  exception?: {
    values?: Array<{
      type?: string;
      value?: string;
      stacktrace?: {
        frames?: Array<{
          filename?: string;
          abs_path?: string;
        }>;
      };
    }>;
  };
  breadcrumbs?: Array<{
    category?: string;
    message?: string;
    data?: Record<string, unknown>;
  }>;
}

export interface TraceSamplingContext {
  name?: string;
  attributes?: Record<string, unknown>;
  inheritOrSampleWith?: (fallbackSampleRate: number) => number;
}

export const SENTRY_DATA_COLLECTION = {
  userInfo: false,
  cookies: false,
  httpHeaders: {
    request: { allow: ['content-type', 'x-request-id'] },
    response: { allow: ['content-type', 'x-request-id'] },
  },
  httpBodies: [] as Array<
    | 'incomingRequest'
    | 'outgoingRequest'
    | 'incomingResponse'
    | 'outgoingResponse'
  >,
  urlQueryParams: false,
  stackFrameVariables: false,
};

const BASELINE_SAMPLE_RATE = 0.05;

const CRITICAL_ROUTE_PATTERNS: readonly RegExp[] = [
  /^\/login(?:\/|$)/,
  /^\/register(?:\/|$)/,
  /^\/api\/auth(?:\/|$)/,
  /^\/api\/bookings(?:\/|$)/,
  /^\/api\/escrows(?:\/|$)/,
  /^\/api\/disputes(?:\/|$)/,
  /^\/properties\/[^/]+\/book(?:\/|$)/,
  /^\/landlord\/bookings(?:\/|$)/,
  /^\/contracts\/[^/]+\/pay(?:\/|$)/,
  /^\/payments(?:\/|$)/,
  /^\/disputes(?:\/|$)/,
];

const ALLOWED_HEADERS = new Set(['content-type', 'x-request-id']);
const AUTH_SCHEME_RE = /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/gi;
const QUERY_SECRET_RE =
  /([?&](?:token|access_token|refresh_token|code|session|key|secret)=)[^&#\s]+/gi;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripQueryAndHash(raw: string): string {
  try {
    const parsed = new URL(raw);
    parsed.search = '';
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return raw.split(/[?#]/, 1)[0] ?? raw;
  }
}

function redactSecrets(text: string): string {
  return text
    .replace(AUTH_SCHEME_RE, '$1 [redacted]')
    .replace(QUERY_SECRET_RE, '$1[redacted]');
}

function extractCandidatePath(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const withoutMethod = trimmed.replace(/^[A-Z]+\s+/, '');
  if (withoutMethod.startsWith('/')) return withoutMethod.split(/[?#]/, 1)[0];
  try {
    return new URL(withoutMethod).pathname;
  } catch {
    return undefined;
  }
}

export function buildTracePropagationTargets(apiUrl: string): RegExp[] {
  const trimmed = apiUrl.trim();
  if (!trimmed) return [];
  try {
    const parsed = new URL(trimmed);
    const normalized = `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`;
    return [new RegExp(`^${escapeRegExp(normalized)}(?:/|$)`)];
  } catch {
    return [];
  }
}

export function sampleTraceRate(context: TraceSamplingContext): number {
  const candidates = [
    extractCandidatePath(context.attributes?.['http.route']),
    extractCandidatePath(context.attributes?.['url.path']),
    extractCandidatePath(context.name),
  ];
  const isCritical = candidates.some(
    (path) =>
      path !== undefined &&
      CRITICAL_ROUTE_PATTERNS.some((pattern) => pattern.test(path))
  );
  if (isCritical) return 1;
  return context.inheritOrSampleWith
    ? context.inheritOrSampleWith(BASELINE_SAMPLE_RATE)
    : BASELINE_SAMPLE_RATE;
}

function scrubRequest(request: ScrubbableRequest): void {
  delete request.cookies;
  delete request.data;
  delete request.query_string;
  if (request.url) request.url = stripQueryAndHash(request.url);
  if (!request.headers) return;
  const safeHeaders: Record<string, string> = {};
  for (const [key, value] of Object.entries(request.headers)) {
    if (ALLOWED_HEADERS.has(key.toLowerCase())) safeHeaders[key] = value;
  }
  request.headers = safeHeaders;
}

function scrubUser(user: ScrubbableEvent['user']): ScrubbableEvent['user'] {
  if (!user) return undefined;
  const safeUser: NonNullable<ScrubbableEvent['user']> = {};
  if (user.id !== undefined) safeUser.id = user.id;
  if (typeof user.email === 'string' && user.email) safeUser.email = user.email;
  if (typeof user.username === 'string' && user.username) {
    safeUser.username = user.username;
  }
  return Object.keys(safeUser).length > 0 ? safeUser : undefined;
}

function scrubExceptions(
  values: NonNullable<ScrubbableEvent['exception']>['values']
): void {
  for (const ex of values ?? []) {
    if (ex.value) ex.value = redactSecrets(ex.value);
    for (const frame of ex.stacktrace?.frames ?? []) {
      if (frame.filename) frame.filename = stripQueryAndHash(frame.filename);
      if (frame.abs_path) frame.abs_path = stripQueryAndHash(frame.abs_path);
    }
  }
}

function scrubBreadcrumbs(breadcrumbs: ScrubbableEvent['breadcrumbs']): void {
  for (const crumb of breadcrumbs ?? []) {
    if (typeof crumb.message === 'string') {
      crumb.message = redactSecrets(crumb.message);
    }
    if (!crumb.data) continue;
    const next = { ...crumb.data };
    for (const field of ['url', 'from', 'to']) {
      if (typeof next[field] === 'string') {
        next[field] = stripQueryAndHash(next[field]);
      }
    }
    crumb.data = next;
  }
}

export function scrubSentryEvent<T extends ScrubbableEvent>(event: T): T {
  if (event.request) scrubRequest(event.request);
  const safeUser = scrubUser(event.user);
  if (safeUser) event.user = safeUser;
  else delete event.user;
  if (typeof event.message === 'string') {
    event.message = redactSecrets(event.message);
  }
  scrubExceptions(event.exception?.values);
  scrubBreadcrumbs(event.breadcrumbs);
  return event;
}
