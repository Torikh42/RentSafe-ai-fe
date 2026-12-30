'use client';

import { useEffect, useRef, useState } from 'react';
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from '@tanstack/react-query';
import { configureApiClient } from '@/lib/api-config';
import { useSession } from '@/lib/auth-client';
import { isTransientSessionError } from '@/lib/auth/access-guard';
import { setObservabilityUser } from '@/lib/observability/error-reporter';
import { shouldRetryQuery } from '@/lib/query-retry';

configureApiClient();

function SessionCacheSync() {
  const { data: session, isPending, error } = useSession();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null>(null);

  const user = session?.user;
  const userId = user?.id ?? null;
  const userEmail = user?.email ?? null;
  const userName = user?.name ?? null;
  const transientSessionOutage = Boolean(
    error && !session && isTransientSessionError(error)
  );

  useEffect(() => {
    if (isPending || transientSessionOutage) return;

    const prevUserId = prevUserIdRef.current;
    if (prevUserId !== null && prevUserId !== userId) {
      queryClient.clear();
    }
    prevUserIdRef.current = userId;

    if (userId) {
      setObservabilityUser({ id: userId, email: userEmail, name: userName });
    } else {
      setObservabilityUser(null);
    }
  }, [
    isPending,
    transientSessionOutage,
    userId,
    userEmail,
    userName,
    queryClient,
  ]);

  return null;
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
            retry: shouldRetryQuery,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <SessionCacheSync />
      {children}
    </QueryClientProvider>
  );
}
