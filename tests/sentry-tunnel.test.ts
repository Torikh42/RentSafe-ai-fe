import { describe, expect, it } from 'bun:test';
import {
  MAX_ENVELOPE_BYTES,
  handleSentryTunnelRequest,
} from '../src/lib/observability/sentry-tunnel';

const ALLOWED_DSN =
  'https://publickey@o4512067974660096.ingest.us.sentry.io/42';

function makeEnvelopeRequest(
  body: string,
  headers: Record<string, string> = {}
): Request {
  return new Request('https://app.example.com/monitoring', {
    method: 'POST',
    body,
    headers: {
      'content-type': 'application/x-sentry-envelope',
      ...headers,
    },
  });
}

describe('handleSentryTunnelRequest', () => {
  it('returns 500 when server DSN is not configured', async () => {
    const req = makeEnvelopeRequest(
      `${JSON.stringify({ dsn: ALLOWED_DSN })}\n{}`
    );
    const res = await handleSentryTunnelRequest(req, undefined);
    expect(res.status).toBe(500);
  });

  it('returns 400 for malformed JSON or missing DSN in envelope header', async () => {
    const badJson = await handleSentryTunnelRequest(
      makeEnvelopeRequest('not-json\n{}'),
      ALLOWED_DSN
    );
    expect(badJson.status).toBe(400);

    const noDsn = await handleSentryTunnelRequest(
      makeEnvelopeRequest('{}\n{}'),
      ALLOWED_DSN
    );
    expect(noDsn.status).toBe(400);
  });

  it('returns 400 when envelope DSN host or project ID does not match', async () => {
    const wrongHost = `${JSON.stringify({
      dsn: 'https://publickey@evil.example.com/42',
    })}\n{}`;
    const resHost = await handleSentryTunnelRequest(
      makeEnvelopeRequest(wrongHost),
      ALLOWED_DSN
    );
    expect(resHost.status).toBe(400);

    const wrongProject = `${JSON.stringify({
      dsn: 'https://publickey@o4512067974660096.ingest.us.sentry.io/999',
    })}\n{}`;
    const resProject = await handleSentryTunnelRequest(
      makeEnvelopeRequest(wrongProject),
      ALLOWED_DSN
    );
    expect(resProject.status).toBe(400);
  });

  it('returns 413 when envelope exceeds size limit', async () => {
    const header = JSON.stringify({ dsn: ALLOWED_DSN });
    const oversized = `${header}\n${'a'.repeat(MAX_ENVELOPE_BYTES + 1)}`;
    const res = await handleSentryTunnelRequest(
      makeEnvelopeRequest(oversized),
      ALLOWED_DSN
    );
    expect(res.status).toBe(413);
  });

  it('forwards valid envelopes without client cookies or auth headers', async () => {
    let capturedUrl = '';
    let capturedInit: RequestInit | undefined;
    const mockFetch: typeof fetch = Object.assign(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        capturedUrl =
          typeof input === 'string'
            ? input
            : input instanceof URL
              ? input.toString()
              : input.url;
        capturedInit = init;
        return new Response('{"id":"evt-1"}', {
          status: 200,
          headers: {
            'content-type': 'application/json',
            'x-sentry-rate-limits': '60:error',
            'set-cookie': 'ignored=1',
          },
        });
      },
      { preconnect: () => {} }
    );

    const body = `${JSON.stringify({ dsn: ALLOWED_DSN })}\n{"type":"event"}\n{}`;
    const req = makeEnvelopeRequest(body, {
      cookie: 'session=secret',
      authorization: 'Bearer topsecret',
    });

    const res = await handleSentryTunnelRequest(req, ALLOWED_DSN, mockFetch);
    expect(res.status).toBe(200);
    expect(capturedUrl).toBe(
      'https://o4512067974660096.ingest.us.sentry.io/api/42/envelope/'
    );
    expect(capturedInit?.headers).toEqual({
      'Content-Type': 'application/x-sentry-envelope',
    });
    expect(res.headers.get('x-sentry-rate-limits')).toBe('60:error');
    expect(res.headers.get('set-cookie')).toBeNull();
  });

  it('returns 502 when upstream Sentry fetch fails', async () => {
    const failingFetch: typeof fetch = Object.assign(
      async () => {
        throw new TypeError('network down');
      },
      { preconnect: () => {} }
    );
    const body = `${JSON.stringify({ dsn: ALLOWED_DSN })}\n{}`;
    const res = await handleSentryTunnelRequest(
      makeEnvelopeRequest(body),
      ALLOWED_DSN,
      failingFetch
    );
    expect(res.status).toBe(502);
  });
});
