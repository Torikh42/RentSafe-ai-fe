import { z } from 'zod';

export const MAX_ENVELOPE_BYTES = 1_000_000;
const FORWARD_TIMEOUT_MS = 15_000;
const FORWARDED_RESPONSE_HEADERS = [
  'content-type',
  'retry-after',
  'x-sentry-rate-limits',
] as const;

const envelopeHeaderSchema = z.object({
  dsn: z.string().optional().catch(undefined),
});

interface ParsedDsnTarget {
  hostname: string;
  projectId: string;
}

function parseDsnTarget(rawDsn: string): ParsedDsnTarget | null {
  try {
    const parsed = new URL(rawDsn);
    const projectId = parsed.pathname.replace(/^\/+/, '').replace(/\/+$/, '');
    if (
      parsed.protocol !== 'https:' ||
      !parsed.hostname ||
      !/^\d+$/.test(projectId)
    ) {
      return null;
    }
    return { hostname: parsed.hostname, projectId };
  } catch {
    return null;
  }
}

function readEnvelopeDsn(headerLine: string | undefined): string | null {
  if (!headerLine) return null;
  try {
    const parsed = envelopeHeaderSchema.safeParse(JSON.parse(headerLine));
    return parsed.success && parsed.data.dsn ? parsed.data.dsn : null;
  } catch {
    return null;
  }
}

function pickResponseHeaders(response: Response): Headers {
  const headers = new Headers();
  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = response.headers.get(name);
    if (value) headers.set(name, value);
  }
  return headers;
}

export async function handleSentryTunnelRequest(
  request: Request,
  expectedDsn: string | undefined,
  fetchImpl: typeof fetch = fetch
): Promise<Response> {
  const expected = expectedDsn ? parseDsnTarget(expectedDsn) : null;
  if (!expected) {
    return new Response('Tunnel not configured', { status: 500 });
  }

  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (contentLength > MAX_ENVELOPE_BYTES) {
    return new Response('Envelope too large', { status: 413 });
  }

  const envelope = await request.text();
  if (new TextEncoder().encode(envelope).byteLength > MAX_ENVELOPE_BYTES) {
    return new Response('Envelope too large', { status: 413 });
  }

  const envelopeDsn = readEnvelopeDsn(envelope.split('\n', 1)[0]);
  const target = envelopeDsn ? parseDsnTarget(envelopeDsn) : null;
  if (
    !target ||
    target.hostname !== expected.hostname ||
    target.projectId !== expected.projectId
  ) {
    return new Response('Invalid DSN', { status: 400 });
  }

  const ingestUrl = `https://${expected.hostname}/api/${expected.projectId}/envelope/`;
  try {
    const upstream = await fetchImpl(ingestUrl, {
      method: 'POST',
      body: envelope,
      headers: { 'Content-Type': 'application/x-sentry-envelope' },
      signal: AbortSignal.timeout(FORWARD_TIMEOUT_MS),
    });
    return new Response(upstream.body, {
      status: upstream.status,
      headers: pickResponseHeaders(upstream),
    });
  } catch {
    return new Response('Failed to forward envelope to Sentry', {
      status: 502,
    });
  }
}
