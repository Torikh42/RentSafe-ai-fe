import { z } from 'zod';

export const DEFAULT_DEV_API_URL = 'http://localhost:8787';

export type SentryEnvironment = 'development' | 'staging' | 'production';

export interface RawEnvInput {
  NEXT_PUBLIC_API_URL?: string;
  NEXT_PUBLIC_MIDTRANS_CLIENT_KEY?: string;
  NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION?: string;
  NEXT_PUBLIC_SENTRY_DSN?: string;
  NEXT_PUBLIC_SENTRY_ENVIRONMENT?: string;
}

export interface AppEnv {
  NEXT_PUBLIC_API_URL: string;
  NEXT_PUBLIC_MIDTRANS_CLIENT_KEY?: string;
  NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION: boolean;
  NEXT_PUBLIC_SENTRY_DSN?: string;
  NEXT_PUBLIC_SENTRY_ENVIRONMENT?: SentryEnvironment;
}

function emptyToUndefined(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

const sentryEnvSchema = z.enum(['development', 'staging', 'production']);

const envSchema = z.object({
  NEXT_PUBLIC_API_URL: z
    .url('NEXT_PUBLIC_API_URL must be a valid absolute URL')
    .transform((url) => url.replace(/\/+$/, '')),
  NEXT_PUBLIC_MIDTRANS_CLIENT_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION: z.boolean(),
  NEXT_PUBLIC_SENTRY_DSN: z
    .url('NEXT_PUBLIC_SENTRY_DSN must be a valid absolute URL')
    .optional(),
  NEXT_PUBLIC_SENTRY_ENVIRONMENT: sentryEnvSchema.optional(),
});

export function parseEnv(raw: RawEnvInput, nodeEnv?: string): AppEnv {
  const apiUrl = emptyToUndefined(raw.NEXT_PUBLIC_API_URL);
  const resolvedApiUrl =
    nodeEnv === 'production' ? apiUrl : (apiUrl ?? DEFAULT_DEV_API_URL);

  const normalized = {
    NEXT_PUBLIC_API_URL: resolvedApiUrl,
    NEXT_PUBLIC_MIDTRANS_CLIENT_KEY: emptyToUndefined(
      raw.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY
    ),
    NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION:
      emptyToUndefined(raw.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION) === 'true',
    NEXT_PUBLIC_SENTRY_DSN: emptyToUndefined(raw.NEXT_PUBLIC_SENTRY_DSN),
    NEXT_PUBLIC_SENTRY_ENVIRONMENT: emptyToUndefined(
      raw.NEXT_PUBLIC_SENTRY_ENVIRONMENT
    ),
  };

  const parsed = envSchema.safeParse(normalized);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment variables:\n${issues}`);
  }

  return parsed.data;
}

// Explicit static dot-accesses so Next.js inlines NEXT_PUBLIC_* into client bundles.
function readStaticProcessEnv(): RawEnvInput {
  return {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_MIDTRANS_CLIENT_KEY:
      process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY,
    NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION:
      process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION,
    NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
    NEXT_PUBLIC_SENTRY_ENVIRONMENT: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT,
  };
}

export const env: AppEnv = parseEnv(
  readStaticProcessEnv(),
  process.env.SKIP_ENV_VALIDATION === '1' ? 'development' : process.env.NODE_ENV
);
