'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { useSession } from '@/lib/auth-client';
import { DisputeDetail } from '@/types/dispute';
import {
  DISPUTE_STATUS_META,
  formatCurrency,
  formatDateTime,
} from '@/components/features/disputes/dispute-helpers';
import { DisputeVerdictCard } from '@/components/features/disputes/DisputeVerdictCard';
import { DisputeThreadPanel } from '@/components/features/disputes/DisputeThreadPanel';
import { DisputeEvidencePanel } from '@/components/features/disputes/DisputeEvidencePanel';
import { AdminResolutionPanel } from '@/components/features/disputes/AdminResolutionPanel';

export default function DisputeDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: session, isPending: sessionPending } = useSession();

  const [dispute, setDispute] = useState<DisputeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [mediating, setMediating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reloadDetail = useCallback(async () => {
    const res = await api.disputes.getDetail(id);
    setDispute(res.data);
  }, [id]);

  useEffect(() => {
    if (!session || !id) return;
    let cancelled = false;
    void api.disputes
      .getDetail(id)
      .then((res) => {
        if (!cancelled) {
          setDispute(res.data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Failed to load dispute case'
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
  }, [session, id]);

  const handleRequestMediation = async () => {
    if (!dispute) return;
    try {
      setMediating(true);
      setError(null);
      await api.disputes.mediate(dispute.id);
      await reloadDetail();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Failed to generate AI mediation'
      );
    } finally {
      setMediating(false);
    }
  };

  if (sessionPending || loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (!dispute) {
    return (
      <div className="rounded-2xl border border-error-500/30 bg-error-50 p-6 text-center text-error-700 max-w-3xl mx-auto">
        <p className="font-semibold">{error || 'Dispute case not found'}</p>
        <Link
          href="/disputes"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Disputes
        </Link>
      </div>
    );
  }

  const currentUserId = session?.user?.id ?? '';
  const userRole = (session?.user as { role?: string })?.role ?? 'tenant';
  const meta = DISPUTE_STATUS_META[dispute.status];
  const canParticipate =
    dispute.status === 'open' || dispute.status === 'mediating';
  const canRequestAiMediation =
    canParticipate &&
    dispute.mediationRound < 2 &&
    (currentUserId === dispute.contract.tenantId ||
      currentUserId === dispute.contract.landlordId ||
      userRole === 'admin');

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <Link
          href="/disputes"
          className="inline-flex items-center gap-2 text-sm font-medium text-secondary-500 hover:text-secondary-900 mb-3"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Disputes
        </Link>

        <div className="rounded-2xl border border-secondary-100 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${meta.badgeClass}`}
              >
                {meta.label}
              </span>
              <span className="rounded-full bg-secondary-100 px-3 py-1 text-xs font-semibold text-secondary-700">
                Round {dispute.mediationRound}/2
              </span>
            </div>
            <Link
              href={`/payments/escrow/${dispute.escrowId}`}
              className="text-xs font-semibold text-primary-600 hover:underline"
            >
              View Related Escrow
            </Link>
          </div>

          <div>
            <h1 className="text-xl font-bold text-secondary-900">
              Deposit Dispute Case
            </h1>
            <p className="mt-2 text-sm text-secondary-700">{dispute.reason}</p>
            <p className="mt-2 text-xs text-secondary-400">
              Opened {formatDateTime(dispute.createdAt)} · Deposit Held:{' '}
              <span className="font-semibold text-secondary-700 tabular-nums">
                {formatCurrency(dispute.contract.depositAmount)}
              </span>
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {canRequestAiMediation && (
        <div className="rounded-2xl border border-primary-200 bg-primary-50 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-secondary-900">
              Ready for Round {dispute.mediationRound + 1} AI Mediation
            </h2>
            <p className="text-sm text-secondary-700 mt-0.5">
              RentSafe AI reviews messages, inspection comparisons, and uploaded
              evidence to propose a fair deposit split.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRequestMediation}
            disabled={mediating}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60 shrink-0"
          >
            {mediating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Request AI Mediation
          </button>
        </div>
      )}

      <DisputeVerdictCard
        dispute={dispute}
        currentUserId={currentUserId}
        onUpdated={reloadDetail}
        onError={setError}
      />

      {dispute.status === 'escalated' && userRole === 'admin' && (
        <AdminResolutionPanel
          dispute={dispute}
          onUpdated={reloadDetail}
          onError={setError}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <DisputeThreadPanel
          dispute={dispute}
          canParticipate={canParticipate}
          onUpdated={reloadDetail}
          onError={setError}
        />
        <DisputeEvidencePanel
          dispute={dispute}
          canParticipate={canParticipate}
          onUpdated={reloadDetail}
          onError={setError}
        />
      </div>
    </div>
  );
}
