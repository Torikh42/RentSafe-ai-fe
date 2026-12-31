'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { signOut, useSession } from '@/lib/auth-client';
import {
  decideDashboardAccess,
  isTransientSessionError,
} from '@/lib/auth/access-guard';
import { setObservabilityUser } from '@/lib/observability/error-reporter';
import { useHydrated } from '@/hooks/use-hydrated';
import { filterNavGroupsByRole } from '@/components/layout/dashboard-nav';
import { Sidebar } from '@/components/layout/Sidebar';
import { MobileTopbar } from '@/components/layout/MobileTopbar';
import { AuthLoadingShell } from '@/components/layout/AuthLoadingShell';
import { SessionErrorFallback } from '@/components/layout/SessionErrorFallback';

export default function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, isPending, error, refetch } = useSession();
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const mounted = useHydrated();
  const [reverifiedError, setReverifiedError] = useState<unknown>(null);
  const reverifyStartedForRef = useRef<unknown>(null);

  const hasTransientError = Boolean(
    error && !session && isTransientSessionError(error)
  );
  const reverified = hasTransientError && reverifiedError === error;
  const decision = decideDashboardAccess({
    isPending: !mounted || isPending,
    session,
    pathname,
    hasTransientError,
    reverified,
  });
  const redirectTo = decision.action === 'redirect' ? decision.to : null;

  useEffect(() => {
    if (session) {
      reverifyStartedForRef.current = null;
      return;
    }

    if (
      decision.action === 'reverify' &&
      reverifyStartedForRef.current !== error
    ) {
      const currentError = error;
      reverifyStartedForRef.current = currentError;
      void Promise.resolve(refetch()).finally(() =>
        setReverifiedError(currentError)
      );
      return;
    }

    if (redirectTo) {
      router.replace(redirectTo);
    }
  }, [decision.action, redirectTo, session, error, refetch, router]);

  const handleRetrySession = () => {
    reverifyStartedForRef.current = null;
    setReverifiedError(null);
    void refetch();
  };

  const handleSignOut = async () => {
    await signOut();
    queryClient.clear();
    setObservabilityUser(null);
    router.push('/');
  };

  if (decision.action === 'loading' || decision.action === 'reverify') {
    return <AuthLoadingShell />;
  }

  if (decision.action === 'error') {
    return <SessionErrorFallback onRetry={handleRetrySession} />;
  }

  if (decision.action === 'redirect' || !session) {
    return null;
  }

  const navGroups = filterNavGroupsByRole(decision.role);
  const userName = session.user.name?.trim() || 'User';
  const roleLabel =
    decision.role.charAt(0).toUpperCase() + decision.role.slice(1);

  return (
    <div className="flex min-h-screen bg-secondary-50 text-foreground selection:bg-primary-500 selection:text-white">
      <Sidebar
        navGroups={navGroups}
        pathname={pathname}
        userName={userName}
        roleLabel={roleLabel}
        onSignOut={() => void handleSignOut()}
      />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:ml-64">
        <MobileTopbar
          navGroups={navGroups}
          pathname={pathname}
          userName={userName}
          roleLabel={roleLabel}
          onSignOut={() => void handleSignOut()}
        />

        <main
          key={pathname}
          className="flex-1 animate-in p-4 duration-200 fade-in motion-reduce:animate-none sm:p-6 lg:p-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
