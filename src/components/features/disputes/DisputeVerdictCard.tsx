'use client';

import { useState } from 'react';
import { Scale, ShieldAlert } from 'lucide-react';
import { useDisputeActions } from '@/hooks/queries/use-disputes';
import { getApiErrorMessage } from '@/lib/api-error';
import { DisputeDetail } from '@/types/dispute';
import { formatCurrency, formatDateTime } from './dispute-helpers';
import { VerdictDecisionActions } from './VerdictDecisionActions';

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
            className="space-y-4 rounded-2xl border border-secondary-100 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {verdict.issuedBy === 'admin' ? (
                  <ShieldAlert
                    className="h-5 w-5 text-error-600"
                    aria-hidden="true"
                  />
                ) : (
                  <Scale
                    className="h-5 w-5 text-accent-700"
                    aria-hidden="true"
                  />
                )}
                <h3 className="text-lg font-bold text-secondary-900">
                  {verdict.issuedBy === 'admin'
                    ? 'Admin Binding Verdict'
                    : `AI Mediation Verdict (Round ${verdict.round})`}
                </h3>
              </div>
              <span className="text-xs text-secondary-500">
                {formatDateTime(verdict.createdAt)}
              </span>
            </div>

            <div className="grid gap-4 rounded-xl bg-secondary-50 p-4 sm:grid-cols-2">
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
              <div className="mb-1 flex items-center justify-between text-xs text-secondary-600">
                <span>Decision Confidence</span>
                <span className="font-semibold tabular-nums">
                  {confidencePct}%
                </span>
              </div>
              <progress
                value={confidencePct}
                max={100}
                aria-label="Decision confidence percentage"
                className="h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-primary-500 [&::-webkit-progress-bar]:bg-secondary-100 [&::-webkit-progress-value]:bg-primary-500"
              />
            </div>

            {isLatest && verdict.issuedBy === 'ai' && (
              <VerdictDecisionActions
                mediationRound={dispute.mediationRound}
                acceptedByTenant={dispute.acceptedByTenant}
                acceptedByLandlord={dispute.acceptedByLandlord}
                canRespond={canRespond}
                waitingOtherParty={waitingOtherParty}
                confirmAction={confirmAction}
                submitting={submitting}
                onSelectAction={setConfirmAction}
                onConfirmDecision={runDecision}
              />
            )}
          </div>
        );
      })}
    </section>
  );
}
