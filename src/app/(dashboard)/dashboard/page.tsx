'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { AlertCircle, Building2, Plus, Search } from 'lucide-react';
import { useSession } from '@/lib/auth-client';
import { normalizeRole } from '@/lib/auth/access-guard';
import { useOverviewStatistics } from '@/hooks/queries/use-statistics';
import { deriveDashboardOverviewState } from '@/lib/dashboard-overview-state';
import { OverviewContent } from '@/components/dashboard/OverviewContent';

function DashboardSkeleton({
  includeHeader = false,
}: {
  includeHeader?: boolean;
}) {
  return (
    <output
      aria-live="polite"
      className="block space-y-6 motion-reduce:animate-none"
    >
      <span className="sr-only">Memuat ringkasan dashboard...</span>
      {includeHeader && (
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <div className="h-8 w-56 animate-pulse rounded bg-secondary-200 motion-reduce:animate-none" />
            <div className="h-4 w-80 max-w-full animate-pulse rounded bg-secondary-100 motion-reduce:animate-none" />
          </div>
          <div className="h-11 w-40 animate-pulse rounded-lg bg-secondary-200 motion-reduce:animate-none" />
        </div>
      )}

      <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-secondary-200 bg-white sm:grid-cols-2 lg:grid-cols-4">
        {['s-1', 's-2', 's-3', 's-4'].map((key, index) => (
          <div
            key={key}
            className={`space-y-2.5 p-5 ${
              index > 0 ? 'border-t border-secondary-200' : ''
            } ${index < 2 ? 'sm:border-t-0' : ''} ${
              index % 2 === 1 ? 'sm:border-l sm:border-secondary-200' : ''
            } ${index > 0 ? 'lg:border-t-0 lg:border-l' : ''}`}
          >
            <div className="h-3 w-24 animate-pulse rounded bg-secondary-100 motion-reduce:animate-none" />
            <div className="h-6 w-20 animate-pulse rounded bg-secondary-200 motion-reduce:animate-none" />
            <div className="h-3 w-28 animate-pulse rounded bg-secondary-100 motion-reduce:animate-none" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-secondary-200 bg-white p-6 lg:col-span-8">
          <div className="mb-5 h-5 w-36 animate-pulse rounded bg-secondary-200 motion-reduce:animate-none" />
          <div className="space-y-4">
            {['q-1', 'q-2', 'q-3'].map((key) => (
              <div
                key={key}
                className="h-16 animate-pulse rounded-lg bg-secondary-100 motion-reduce:animate-none"
              />
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-secondary-200 bg-white p-6 lg:col-span-4">
          <div className="mb-5 h-5 w-32 animate-pulse rounded bg-secondary-200 motion-reduce:animate-none" />
          <div className="space-y-4">
            {['a-1', 'a-2', 'a-3'].map((key) => (
              <div
                key={key}
                className="h-14 animate-pulse rounded-lg bg-secondary-100 motion-reduce:animate-none"
              />
            ))}
          </div>
        </div>
      </div>
    </output>
  );
}

function DashboardContent() {
  const { data: session, isPending: isSessionPending } = useSession();
  const userRole = normalizeRole(
    (session?.user as { role?: string | null } | undefined)?.role
  );
  const isLandlord = userRole === 'landlord';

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

  if (viewState.status === 'loading') {
    return (
      <div className="mx-auto w-full max-w-6xl">
        <DashboardSkeleton includeHeader />
      </div>
    );
  }

  const headingTitle = isLandlord ? 'Ringkasan Portofolio' : 'Ringkasan Sewa';
  const ctaHref = isLandlord ? '/landlord/properties?add=true' : '/properties';
  const ctaLabel = isLandlord ? 'Tambah Property' : 'Cari Property';

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-primary-900 sm:text-3xl">
            {headingTitle}
          </h1>
          <p className="mt-1 text-sm text-secondary-600">
            Pantau Booking, Contract, dan tindakan yang perlu segera
            diselesaikan.
          </p>
        </div>

        <Link
          href={ctaHref}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-accent-500 px-4 py-2.5 text-sm font-semibold text-primary-900 transition-colors hover:bg-accent-600 focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          {isLandlord ? (
            <Plus className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Search className="h-4 w-4" aria-hidden="true" />
          )}
          {ctaLabel}
        </Link>
      </div>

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
            className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-error-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-error-800 focus-visible:ring-2 focus-visible:ring-error-500 focus-visible:outline-none"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {viewState.status === 'empty' && (
        <div className="rounded-xl border border-secondary-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-50">
            <Building2
              className="h-6 w-6 text-primary-700"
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
            className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-primary-500 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none"
          >
            {viewState.actionLabel}
          </Link>
        </div>
      )}

      {viewState.status === 'ready' && (
        <OverviewContent userRole={userRole} stats={viewState.stats} />
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl">
          <DashboardSkeleton includeHeader />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
