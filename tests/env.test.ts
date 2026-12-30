import { describe, expect, it } from 'bun:test';
import { DEFAULT_DEV_API_URL, parseEnv } from '../src/env';

describe('parseEnv', () => {
  it('defaults NEXT_PUBLIC_API_URL to local Workers port in development and test', () => {
    expect(DEFAULT_DEV_API_URL).toBe('http://localhost:8787');
    expect(parseEnv({}, 'development').NEXT_PUBLIC_API_URL).toBe(
      'http://localhost:8787'
    );
    expect(
      parseEnv({ NEXT_PUBLIC_API_URL: '   ' }, 'test').NEXT_PUBLIC_API_URL
    ).toBe('http://localhost:8787');
  });

  it('rejects missing or whitespace-only NEXT_PUBLIC_API_URL in production', () => {
    expect(() => parseEnv({}, 'production')).toThrow('NEXT_PUBLIC_API_URL');
    expect(() =>
      parseEnv({ NEXT_PUBLIC_API_URL: '   ' }, 'production')
    ).toThrow('NEXT_PUBLIC_API_URL');
  });

  it('rejects invalid NEXT_PUBLIC_API_URL in any mode and strips trailing slashes', () => {
    expect(() =>
      parseEnv({ NEXT_PUBLIC_API_URL: 'not-a-url' }, 'development')
    ).toThrow('NEXT_PUBLIC_API_URL');
    expect(() =>
      parseEnv({ NEXT_PUBLIC_API_URL: 'not-a-url' }, 'production')
    ).toThrow('NEXT_PUBLIC_API_URL');
    expect(
      parseEnv(
        { NEXT_PUBLIC_API_URL: 'https://api.example.com///' },
        'production'
      ).NEXT_PUBLIC_API_URL
    ).toBe('https://api.example.com');
  });

  it('parses optional Midtrans vars with safe defaults', () => {
    const defaults = parseEnv({}, 'development');
    expect(defaults.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION).toBe(false);
    expect(defaults.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY).toBeUndefined();

    const prod = parseEnv(
      {
        NEXT_PUBLIC_API_URL: 'https://api.example.com',
        NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION: 'true',
        NEXT_PUBLIC_MIDTRANS_CLIENT_KEY: '  SB-Mid-client-123  ',
      },
      'production'
    );
    expect(prod.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION).toBe(true);
    expect(prod.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY).toBe('SB-Mid-client-123');

    const explicitFalse = parseEnv(
      {
        NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION: 'false',
        NEXT_PUBLIC_MIDTRANS_CLIENT_KEY: '   ',
      },
      'development'
    );
    expect(explicitFalse.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION).toBe(false);
    expect(explicitFalse.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY).toBeUndefined();
  });

  it('validates optional Sentry DSN and environment', () => {
    const empty = parseEnv(
      {
        NEXT_PUBLIC_SENTRY_DSN: '   ',
        NEXT_PUBLIC_SENTRY_ENVIRONMENT: '',
      },
      'development'
    );
    expect(empty.NEXT_PUBLIC_SENTRY_DSN).toBeUndefined();
    expect(empty.NEXT_PUBLIC_SENTRY_ENVIRONMENT).toBeUndefined();

    const valid = parseEnv(
      {
        NEXT_PUBLIC_API_URL: 'https://api.example.com',
        NEXT_PUBLIC_SENTRY_DSN: 'https://key@o1.ingest.us.sentry.io/42',
        NEXT_PUBLIC_SENTRY_ENVIRONMENT: 'staging',
      },
      'production'
    );
    expect(valid.NEXT_PUBLIC_SENTRY_DSN).toBe(
      'https://key@o1.ingest.us.sentry.io/42'
    );
    expect(valid.NEXT_PUBLIC_SENTRY_ENVIRONMENT).toBe('staging');

    expect(() =>
      parseEnv({ NEXT_PUBLIC_SENTRY_DSN: 'invalid-dsn' }, 'development')
    ).toThrow('NEXT_PUBLIC_SENTRY_DSN');
    expect(() =>
      parseEnv({ NEXT_PUBLIC_SENTRY_ENVIRONMENT: 'qa' }, 'development')
    ).toThrow('NEXT_PUBLIC_SENTRY_ENVIRONMENT');
  });
});
