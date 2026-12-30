import * as Sentry from '@sentry/nextjs';
import { ApiError } from '@/lib/errors';

export interface ReportContext {
  source: string;
  extra?: {
    digest?: string;
  };
}

export interface ObservabilityUser {
  id: string;
  email?: string | null;
  name?: string | null;
}

const reportedErrors = new WeakMap<object, string>();
const reportListeners = new Set<() => void>();

function notifyListeners(): void {
  for (const listener of reportListeners) {
    listener();
  }
}

function captureOnce(thrown: object | undefined, run: () => string): string {
  if (!thrown) return run();
  const existing = reportedErrors.get(thrown);
  if (existing !== undefined) return existing;
  const eventId = run();
  reportedErrors.set(thrown, eventId);
  notifyListeners();
  return eventId;
}

function isExpectedClientError(cause: unknown): cause is ApiError {
  return cause instanceof ApiError && cause.status >= 400 && cause.status < 500;
}

function isAbortError(cause: unknown): boolean {
  return cause instanceof Error && cause.name === 'AbortError';
}

function buildTags(cause: unknown, ctx: ReportContext): Record<string, string> {
  const tags: Record<string, string> = { source: ctx.source };
  if (cause instanceof ApiError) {
    tags['http.status'] = String(cause.status);
    if (cause.code) tags['error.code'] = cause.code;
    if (cause.requestId) tags.request_id = cause.requestId;
  }
  return tags;
}

export function subscribeToReports(listener: () => void): () => void {
  reportListeners.add(listener);
  return () => {
    reportListeners.delete(listener);
  };
}

export function reportedReference(error: Error): string {
  return reportedErrors.get(error) ?? '';
}

export function shortReference(reference: string): string {
  return reference ? reference.replaceAll('-', '').slice(0, 8) : '';
}

export function setObservabilityUser(user: ObservabilityUser | null): void {
  if (!user) {
    Sentry.setUser(null);
    return;
  }
  Sentry.setUser({
    id: user.id,
    email: user.email ?? undefined,
    username: user.name ?? undefined,
  });
}

export function reportError(cause: unknown, ctx: ReportContext): string {
  if (isAbortError(cause)) return '';

  if (isExpectedClientError(cause)) {
    Sentry.addBreadcrumb({
      category: ctx.source,
      level: 'info',
      message: cause.code ?? 'expected_client_error',
      data: { status: cause.status },
    });
    return '';
  }

  const target =
    typeof cause === 'object' && cause !== null ? cause : undefined;
  return captureOnce(
    target,
    () =>
      Sentry.captureException(cause, {
        tags: buildTags(cause, ctx),
        extra: ctx.extra?.digest ? { digest: ctx.extra.digest } : undefined,
      }) || ''
  );
}
