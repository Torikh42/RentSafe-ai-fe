import { describe, expect, it } from 'bun:test';
import {
  buildTracePropagationTargets,
  sampleTraceRate,
  scrubSentryEvent,
  type ScrubbableEvent,
} from '../src/lib/observability/sentry-policy';

describe('buildTracePropagationTargets', () => {
  it('matches only the exact API origin and path prefix', () => {
    const targets = buildTracePropagationTargets(
      'https://api.rentsafe.example.com/'
    );
    expect(targets).toHaveLength(1);
    const pattern = targets[0];

    expect(pattern.test('https://api.rentsafe.example.com/api/bookings')).toBe(
      true
    );
    expect(pattern.test('https://api.rentsafe.example.com')).toBe(true);
    expect(pattern.test('https://evil.com/api/bookings')).toBe(false);
    expect(
      pattern.test('https://api.rentsafe.example.com.evil.com/api/bookings')
    ).toBe(false);
  });

  it('returns an empty list for empty or invalid URLs', () => {
    expect(buildTracePropagationTargets('')).toEqual([]);
    expect(buildTracePropagationTargets('not-a-url')).toEqual([]);
  });
});

describe('sampleTraceRate', () => {
  it('samples 100% on critical auth, booking, escrow, and dispute flows', () => {
    const criticalPaths = [
      '/login',
      '/register',
      '/api/auth/session',
      '/api/bookings',
      '/api/escrows/esc-1',
      '/api/disputes/dsp-1',
      '/properties/123/book',
      '/landlord/bookings',
      '/contracts/1/pay',
      '/payments',
      '/payments/escrow/1',
      '/disputes',
      '/disputes/1',
    ];

    for (const path of criticalPaths) {
      expect(sampleTraceRate({ name: `GET ${path}` })).toBe(1);
      expect(sampleTraceRate({ attributes: { 'http.route': path } })).toBe(1);
      expect(sampleTraceRate({ attributes: { 'url.path': path } })).toBe(1);
    }
  });

  it('samples 5% or delegates to inheritOrSampleWith on baseline routes', () => {
    for (const path of ['/', '/properties', '/dashboard']) {
      expect(sampleTraceRate({ name: `GET ${path}` })).toBe(0.05);
      expect(
        sampleTraceRate({
          name: `GET ${path}`,
          inheritOrSampleWith: (fallback) => fallback,
        })
      ).toBe(0.05);
    }

    expect(
      sampleTraceRate({
        name: 'GET /properties',
        inheritOrSampleWith: () => 1,
      })
    ).toBe(1);
  });
});

describe('scrubSentryEvent', () => {
  it('strips cookies, bodies, query strings, and sensitive headers', () => {
    const event: ScrubbableEvent = {
      request: {
        url: 'https://app.rentsafe.example.com/contracts/1?token=secret#hash',
        cookies: { session: 'abc' },
        data: { password: 'pw' },
        query_string: 'token=secret',
        headers: {
          authorization: 'Bearer abc.def.ghi',
          cookie: 'session=abc',
          'set-cookie': 'session=xyz',
          'x-api-key': 'k123',
          'x-auth-token': 'tok',
          referer: 'https://app.rentsafe.example.com/?token=secret',
          'content-type': 'application/json',
          'x-request-id': 'req-42',
        },
      },
    };

    const scrubbed = scrubSentryEvent(event);
    expect(scrubbed.request?.cookies).toBeUndefined();
    expect(scrubbed.request?.data).toBeUndefined();
    expect(scrubbed.request?.query_string).toBeUndefined();
    expect(scrubbed.request?.url).toBe(
      'https://app.rentsafe.example.com/contracts/1'
    );
    expect(scrubbed.request?.headers).toEqual({
      'content-type': 'application/json',
      'x-request-id': 'req-42',
    });
  });

  it('retains only id, email, and username on user context', () => {
    const kept = scrubSentryEvent({
      user: {
        id: 'u-1',
        email: 'tenant@example.com',
        username: 'budi',
        ip_address: '1.2.3.4',
        token: 'secret',
      },
    });
    expect(kept.user).toEqual({
      id: 'u-1',
      email: 'tenant@example.com',
      username: 'budi',
    });

    const emptied = scrubSentryEvent({
      user: { ip_address: '1.2.3.4' },
    });
    expect(emptied.user).toBeUndefined();
  });

  it('redacts bearer, basic, and query tokens in messages and exceptions', () => {
    const scrubbed = scrubSentryEvent({
      message:
        'Failed with Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig and ?token=abc123',
      exception: {
        values: [
          {
            type: 'Error',
            value: 'Rejected Authorization: Basic dXNlcjpwYXNz',
          },
        ],
      },
    });

    expect(scrubbed.message).not.toContain('eyJhbGciOiJIUzI1NiJ9');
    expect(scrubbed.message).not.toContain('abc123');
    expect(scrubbed.message).toContain('Bearer [redacted]');
    expect(scrubbed.message).toContain('?token=[redacted]');
    const ex = scrubbed.exception?.values?.[0];
    expect(ex?.value).not.toContain('dXNlcjpwYXNz');
    expect(ex?.value).toContain('Basic [redacted]');
  });

  it('strips query strings from stack frames', () => {
    const scrubbed = scrubSentryEvent({
      exception: {
        values: [
          {
            type: 'Error',
            stacktrace: {
              frames: [
                {
                  filename: 'https://app.example.com/chunk.js?v=1#top',
                  abs_path: 'https://app.example.com/chunk.js?token=abc',
                },
              ],
            },
          },
        ],
      },
    });

    const frame = scrubbed.exception?.values?.[0]?.stacktrace?.frames?.[0];
    expect(frame?.filename).toBe('https://app.example.com/chunk.js');
    expect(frame?.abs_path).toBe('https://app.example.com/chunk.js');
  });

  it('strips query strings from breadcrumb url, from, and to', () => {
    const scrubbed = scrubSentryEvent({
      breadcrumbs: [
        {
          category: 'navigation',
          data: {
            url: 'https://api.example.com/bookings?code=999#s',
            from: '/login?next=/dashboard&token=1',
            to: '/contracts/1?secret=2',
          },
        },
      ],
    });

    const data = scrubbed.breadcrumbs?.[0]?.data;
    expect(data?.url).toBe('https://api.example.com/bookings');
    expect(data?.from).toBe('/login');
    expect(data?.to).toBe('/contracts/1');
  });
});
