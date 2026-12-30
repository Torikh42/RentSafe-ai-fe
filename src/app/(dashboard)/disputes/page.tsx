'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { useMyDisputes } from '@/hooks/queries/use-disputes';
import { getApiErrorMessage } from '@/lib/api-error';
import { useSession } from '@/lib/auth-client';
import { Dispute } from '@/types/dispute';
import {
  DISPUTE_STATUS_META,
  formatDateTime,
} from '@/components/features/disputes/dispute-helpers';

type FilterTab = 'all' | 'active' | 'escalated' | 'closed';

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'escalated', label: 'Escalated' },
  { key: 'closed', label: 'Closed' },
];

function matchesTab(dispute: Dispute, tab: FilterTab): boolean {
  if (tab === 'all') return true;
  if (tab === 'active') {
    return (
      dispute.status === 'open' ||
      dispute.status === 'mediating' ||
      dispute.status === 'verdict_given'
    );
  }
  if (tab === 'escalated') return dispute.status === 'escalated';
  return dispute.status === 'accepted' || dispute.status === 'closed';
}

export default function DisputesPage() {
  const { data: session, isPending: sessionPending } = useSession();
  const userRole = (session?.user as { role?: string })?.role ?? 'tenant';
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const {
    data: disputes = [],
    isLoading,
    error: queryError,
    refetch,
  } = useMyDisputes(undefined, Boolean(session));
  const error = queryError ? getApiErrorMessage(queryError) : null;

  const handleRetry = () => {
    void refetch();
  };

  const filtered = disputes.filter((d) => matchesTab(d, activeTab));

  if (sessionPending || isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">
            Disputes Center
          </h1>
          <p className="mt-1 text-sm text-secondary-500">
            {userRole === 'admin'
              ? 'Review escalated deposit disputes and issue binding resolutions.'
              : 'Resolve security deposit disagreements with bounded 2-round AI mediation.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeTab === tab.key
                  ? 'bg-primary-500 text-white'
                  : 'border border-secondary-200 bg-white text-secondary-600 hover:bg-secondary-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-error-500/30 bg-error-50 p-4 text-sm text-error-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="cursor-pointer rounded-lg border border-error-500/30 bg-white px-3 py-1.5 text-xs font-semibold text-error-700"
          >
            Retry
          </button>
        </div>
      )}

      {!error && filtered.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-secondary-100 bg-white p-10 text-center shadow-sm">
          <Scale className="mx-auto h-10 w-10 text-secondary-300" />
          <h2 className="text-lg font-bold text-secondary-900">
            No disputes found
          </h2>
          <p className="mx-auto max-w-md text-sm text-secondary-500">
            {activeTab === 'all'
              ? 'Disputes opened from an escrow settlement appear here.'
              : `No disputes match the ${activeTab} filter.`}
          </p>
          <Link
            href="/payments"
            className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600"
          >
            View Escrow Payments <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((dispute) => {
            const meta = DISPUTE_STATUS_META[dispute.status];
            return (
              <Link
                key={dispute.id}
                href={`/disputes/${dispute.id}`}
                className="group flex flex-col gap-4 rounded-2xl border border-secondary-100 bg-white p-5 shadow-sm transition-colors hover:border-primary-300 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${meta.badgeClass}`}
                    >
                      {dispute.status === 'escalated' && (
                        <ShieldAlert className="h-3.5 w-3.5" />
                      )}
                      {meta.label}
                    </span>
                    <span className="rounded-full bg-secondary-100 px-2.5 py-1 text-xs font-semibold text-secondary-700">
                      Round {dispute.mediationRound}/2
                    </span>
                    <span className="text-xs text-secondary-600">
                      {formatDateTime(dispute.updatedAt)}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-sm font-semibold text-secondary-900">
                    {dispute.reason}
                  </p>
                  <p className="text-xs text-secondary-500">
                    Case ID: {dispute.id.slice(0, 8)} · Contract:{' '}
                    {dispute.contractId.slice(0, 8)}
                  </p>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary-600 transition-transform group-hover:translate-x-0.5">
                  Open Mediation Room <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
