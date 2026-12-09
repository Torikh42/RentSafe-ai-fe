'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { api } from '@/lib/api';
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
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    void api.disputes
      .listMy()
      .then((res) => {
        if (!cancelled) {
          setDisputes(res.data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Failed to load disputes'
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    void api.disputes
      .listMy()
      .then((res) => setDisputes(res.data))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Failed to load disputes')
      )
      .finally(() => setLoading(false));
  };

  const filtered = disputes.filter((d) => matchesTab(d, activeTab));

  if (sessionPending || loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">
            Disputes Center
          </h1>
          <p className="text-sm text-secondary-500 mt-1">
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
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-error-500/30 bg-error-50 p-4 text-sm text-error-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-error-700 border border-error-500/30"
          >
            Retry
          </button>
        </div>
      )}

      {!error && filtered.length === 0 ? (
        <div className="rounded-2xl border border-secondary-100 bg-white p-10 text-center space-y-3 shadow-sm">
          <Scale className="h-10 w-10 text-secondary-300 mx-auto" />
          <h2 className="text-lg font-bold text-secondary-900">
            No disputes found
          </h2>
          <p className="text-sm text-secondary-500 max-w-md mx-auto">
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
                className="group rounded-2xl border border-secondary-100 bg-white p-5 shadow-sm hover:border-primary-300 transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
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
                    <span className="text-xs text-secondary-400">
                      {formatDateTime(dispute.updatedAt)}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-secondary-900 line-clamp-2">
                    {dispute.reason}
                  </p>
                  <p className="text-xs text-secondary-500">
                    Case ID: {dispute.id.slice(0, 8)} · Contract:{' '}
                    {dispute.contractId.slice(0, 8)}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 group-hover:translate-x-0.5 transition-transform shrink-0">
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
