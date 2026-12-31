'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Building2, Loader2 } from 'lucide-react';
import { useSession } from '@/lib/auth-client';
import { useOverviewStatistics } from '@/hooks/queries/use-statistics';
import { deriveDashboardOverviewState } from '@/lib/dashboard-overview-state';
import { OverviewContent } from '@/components/dashboard/OverviewContent';

function DashboardLoading() {
  return (
    <output
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-4"
    >
      <Loader2
        className="h-8 w-8 animate-spin text-accent-700 motion-reduce:animate-none"
        aria-hidden="true"
      />
      <p className="font-mono text-xs tracking-widest text-secondary-600 uppercase">
        Memuat ringkasan portofolio...
      </p>
    </output>
  );
}

function DashboardContent() {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = useSession();
  const userRole = (session?.user as { role?: string })?.role ?? 'tenant';
  const {
    data: stats,
    isLoading: isStatsLoading,
    isError: isStatsError,
    error: statsError,
    refetch,
  } = useOverviewStatistics(Boolean(session));

  const viewState = deriveDashboardOverviewState({
    userRole,
    isSessionPending,
    isStatsLoading,
    isStatsError,
    error: statsError,
    stats,
  });

  const handleAddPropertyRedirect = () => {
    router.push('/landlord/properties?add=true');
  };

  return (
    <div className="w-full">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="font-sans text-3xl font-semibold tracking-tight text-primary-900">
            Portfolio Overview
          </h1>
          <p className="mt-1 text-sm text-secondary-600">
            Ringkasan Property, Booking, dan Contract yang membutuhkan perhatian
            Anda.
          </p>
        </div>
      </div>

      {viewState.status === 'loading' && <DashboardLoading />}

      {viewState.status === 'error' && (
        <div
          role="alert"
          className="rounded-xl border border-error-200 bg-error-50 p-8 text-center"
        >
          <AlertCircle
            className="mx-auto h-8 w-8 text-error-700"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-base font-semibold text-error-900">
            Gagal Memuat Ringkasan
          </h2>
          <p className="mt-1 text-sm text-error-700">{viewState.message}</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-error-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-error-800"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {viewState.status === 'empty' && (
        <div className="rounded-2xl border border-secondary-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-50">
            <Building2
              className="h-6 w-6 text-primary-500"
              aria-hidden="true"
            />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-primary-900">
            {viewState.title}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-secondary-600">
            {viewState.description}
          </p>
          <Link
            href={viewState.actionHref}
            className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-primary-500 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
          >
            {viewState.actionLabel}
          </Link>
        </div>
      )}

      {viewState.status === 'ready' && (
        <OverviewContent
          userRole={userRole}
          properties={viewState.stats.properties ?? []}
          bookings={viewState.stats.bookings}
          contracts={viewState.stats.contracts}
          onAddPropertyClick={handleAddPropertyRedirect}
        />
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}
