import { env } from '@/env';
import { handleSentryTunnelRequest } from '@/lib/observability/sentry-tunnel';

export async function POST(request: Request): Promise<Response> {
  return handleSentryTunnelRequest(request, env.NEXT_PUBLIC_SENTRY_DSN);
}
