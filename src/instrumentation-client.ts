import * as Sentry from '@sentry/nextjs';
import { env } from '@/env';
import {
  SENTRY_DATA_COLLECTION,
  buildTracePropagationTargets,
  sampleTraceRate,
  scrubSentryEvent,
} from '@/lib/observability/sentry-policy';

if (env.NEXT_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: env.NEXT_PUBLIC_SENTRY_DSN,
    environment: env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
    dataCollection: SENTRY_DATA_COLLECTION,
    tunnel: '/monitoring',
    tracesSampler: sampleTraceRate,
    tracePropagationTargets: buildTracePropagationTargets(
      env.NEXT_PUBLIC_API_URL
    ),
    beforeSend: (event) => scrubSentryEvent(event),
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        maskAllText: true,
        blockAllMedia: true,
      }),
    ],
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0.1,
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
