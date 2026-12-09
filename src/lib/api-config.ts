import { client } from '@/lib/api/client.gen';
import { ApiError, ApiTransportError } from '@/lib/errors';

const DEFAULT_API_URL = 'http://localhost:8787';

let configured = false;

function resolveRequestSignal(
  input: RequestInfo | URL,
  init?: RequestInit
): AbortSignal {
  const timeoutSignal = AbortSignal.timeout(30_000);
  const callerSignal =
    init?.signal ?? (input instanceof Request ? input.signal : undefined);
  return callerSignal && typeof AbortSignal.any === 'function'
    ? AbortSignal.any([callerSignal, timeoutSignal])
    : (callerSignal ?? timeoutSignal);
}

function handleFetchTransportError(
  cause: unknown,
  callerSignal?: AbortSignal | null
): never {
  if (
    cause instanceof Error &&
    (cause.name === 'AbortError' || cause.name === 'TimeoutError')
  ) {
    if (callerSignal?.aborted) throw cause;
    throw new ApiTransportError();
  }
  if (cause instanceof TypeError) throw new ApiTransportError();
  throw cause;
}

export function configureApiClient(): void {
  if (configured) return;
  configured = true;

  const baseUrl =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || DEFAULT_API_URL;

  client.setConfig({
    baseUrl,
    credentials: 'include',
    throwOnError: true,
    fetch: async (input, init) => {
      const callerSignal =
        init?.signal ?? (input instanceof Request ? input.signal : undefined);
      const signal = resolveRequestSignal(input, init);

      try {
        return await fetch(input, { ...init, signal });
      } catch (cause: unknown) {
        return handleFetchTransportError(cause, callerSignal);
      }
    },
  });

  client.interceptors.error.use((error, response) =>
    ApiError.fromResponse(error, response)
  );
}

configureApiClient();
