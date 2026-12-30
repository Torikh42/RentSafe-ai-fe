import * as Sentry from '@sentry/nextjs';
import { env } from '@/env';
import {
  SENTRY_DATA_COLLECTION,
  sampleTraceRate,
  scrubSentryEvent,
} from '@/lib/observability/sentry-policy';

if (env.NEXT_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: env.NEXT_PUBLIC_SENTRY_DSN,
    environment: env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
    dataCollection: SENTRY_DATA_COLLECTION,
    tracesSampler: sampleTraceRate,
    beforeSend: (event) => scrubSentryEvent(event),
  });
}
