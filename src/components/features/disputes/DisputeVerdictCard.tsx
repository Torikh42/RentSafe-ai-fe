'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Scale,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useDisputeActions } from '@/hooks/queries/use-disputes';
import { getApiErrorMessage } from '@/lib/api-error';
import { DisputeDetail } from '@/types/dispute';
import { formatCurrency, formatDateTime } from './dispute-helpers';

interface DisputeVerdictCardProps {
  dispute: DisputeDetail;
  currentUserId: string;
  onUpdated: () => Promise<void>;
  onError: (msg: string | null) => void;
}

export function DisputeVerdictCard({
  dispute,
  currentUserId,
  onUpdated,
  onError,
}: DisputeVerdictCardProps) {
  const { acceptVerdict, rejectVerdict } = useDisputeActions(dispute.id);
  const [confirmAction, setConfirmAction] = useState<
    'accept' | 'reject' | null
  >(null);
  const submitting = acceptVerdict.isPending || rejectVerdict.isPending;

  const isTenant = currentUserId === dispute.contract.tenantId;
  const isLandlord = currentUserId === dispute.contract.landlordId;
  const canRespond =
    dispute.status === 'verdict_given' &&
    ((isTenant && !dispute.acceptedByTenant) ||
      (isLandlord && !dispute.acceptedByLandlord));
  const waitingOtherParty =
    dispute.status === 'verdict_given' &&
    ((isTenant && dispute.acceptedByTenant) ||
      (isLandlord && dispute.acceptedByLandlord));

  const runDecision = async (decision: 'accept' | 'reject') => {
    try {
      onError(null);
      if (decision === 'accept') {
        await acceptVerdict.mutateAsync();
      } else {
        await rejectVerdict.mutateAsync();
      }
      setConfirmAction(null);
      await onUpdated();
    } catch (err: unknown) {
      onError(getApiErrorMessage(err) || `Failed to ${decision} verdict`);
    }
  };

  if (dispute.verdicts.length === 0) {
    return (
      <section className="rounded-2xl border border-secondary-100 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 text-secondary-900">
          <Scale className="h-5 w-5 text-primary-600" />
          <h2 className="text-lg font-bold">Arbitration Verdicts</h2>
        </div>
        <p className="mt-2 text-sm text-secondary-600">
          No verdict has been issued yet. Exchange messages and upload evidence,
          then request AI Mediation when ready.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      {dispute.verdicts.map((verdict, index) => {
        const isLatest = index === dispute.verdicts.length - 1;
        const confidencePct = Math.round(
          Math.max(0, Math.min(1, verdict.confidenceScore)) * 100
        );
        return (
          <div
            key={verdict.id}
            className="rounded-2xl border border-secondary-100 bg-white p-6 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {verdict.issuedBy === 'admin' ? (
                  <ShieldAlert className="h-5 w-5 text-error-600" />
                ) : (
                  <Sparkles className="h-5 w-5 text-accent-600" />
                )}
                <h3 className="text-lg font-bold text-secondary-900">
                  {verdict.issuedBy === 'admin'
                    ? 'Admin Final Verdict'
                    : `AI Mediation Verdict (Round ${verdict.round}/2)`}
                </h3>
              </div>
              <span className="text-xs text-secondary-500">
                {formatDateTime(verdict.createdAt)}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 rounded-xl bg-secondary-50 p-4">
              <div>
                <p className="text-xs font-medium text-secondary-500">
                  Landlord Deduction
                </p>
                <p className="text-xl font-bold text-secondary-900 tabular-nums">
                  {formatCurrency(verdict.deductionAmount)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-secondary-500">
                  Tenant Refund
                </p>
                <p className="text-xl font-bold text-primary-600 tabular-nums">
                  {formatCurrency(verdict.refundAmount)}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm text-secondary-700">
              <p className="font-semibold text-secondary-900">Reasoning</p>
              <p className="whitespace-pre-line">{verdict.reasoning}</p>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-secondary-600 mb-1">
                <span>Decision Confidence</span>
                <span className="font-semibold tabular-nums">
                  {confidencePct}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-secondary-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary-500"
                  style={{ width: `${confidencePct}%` }}
                />
              </div>
            </div>

            {isLatest && verdict.issuedBy === 'ai' && (
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-secondary-100 text-xs">
                <span
                  className={`rounded-full px-2.5 py-1 font-semibold ${
                    dispute.acceptedByTenant
                      ? 'bg-success-50 text-success-700'
                      : 'bg-secondary-100 text-secondary-600'
                  }`}
                >
                  Tenant:{' '}
                  {dispute.acceptedByTenant ? 'Accepted' : 'Pending response'}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 font-semibold ${
                    dispute.acceptedByLandlord
                      ? 'bg-success-50 text-success-700'
                      : 'bg-secondary-100 text-secondary-600'
                  }`}
                >
                  Landlord:{' '}
                  {dispute.acceptedByLandlord ? 'Accepted' : 'Pending response'}
                </span>
              </div>
            )}

            {isLatest && waitingOtherParty && (
              <p className="text-sm text-primary-700 font-medium">
                You accepted this verdict. Waiting for the other party to
                respond.
              </p>
            )}

            {isLatest && canRespond && !confirmAction && (
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmAction('accept')}
                  disabled={submitting}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4" /> Accept Verdict
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction('reject')}
                  disabled={submitting}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-error-500/30 bg-error-50 px-4 py-2.5 text-sm font-semibold text-error-700 hover:bg-error-500/10 disabled:opacity-60"
                >
                  <XCircle className="h-4 w-4" />
                  {dispute.mediationRound < 2
                    ? 'Reject & Continue to Round 2'
                    : 'Reject & Escalate to Admin'}
                </button>
              </div>
            )}

            {isLatest && canRespond && confirmAction && (
              <div className="rounded-xl border border-secondary-200 bg-secondary-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-sm font-medium text-secondary-900">
                  {confirmAction === 'accept'
                    ? 'Confirm accepting this verdict? Once both parties accept, escrow settles immediately.'
                    : dispute.mediationRound < 2
                      ? 'Confirm rejecting Round 1 verdict and reopening Round 2 mediation?'
                      : 'Confirm rejecting the final AI round and escalating this dispute to an Admin?'}
                </p>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => runDecision(confirmAction)}
                    disabled={submitting}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-secondary-900 px-4 py-2 text-sm font-semibold text-white hover:bg-secondary-800 disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    disabled={submitting}
                    className="cursor-pointer rounded-lg border border-secondary-200 bg-white px-4 py-2 text-sm font-medium text-secondary-700 hover:bg-secondary-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
