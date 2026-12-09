'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, Scale } from 'lucide-react';
import { useAcceptSettlement } from '@/hooks/queries/use-payments';
import { getApiErrorMessage } from '@/lib/api-error';
import { EscrowDetail } from '@/types/escrow';

interface ProposedSettlementViewProps {
  escrow: EscrowDetail;
  isLandlord: boolean;
  isTenant: boolean;
  depositAmount: number;
  formatCurrency: (amount: number) => string;
  onUpdated: () => Promise<void> | void;
  onToggleDispute: () => void;
  onError: (msg: string | null) => void;
}

export function ProposedSettlementView({
  escrow,
  isLandlord,
  isTenant,
  depositAmount,
  formatCurrency,
  onUpdated,
  onToggleDispute,
  onError,
}: ProposedSettlementViewProps) {
  const acceptSettlement = useAcceptSettlement(escrow.id);
  const [confirmAccept, setConfirmAccept] = useState(false);
  const submitting = acceptSettlement.isPending;

  const handleAccept = async () => {
    try {
      onError(null);
      await acceptSettlement.mutateAsync();
      setConfirmAccept(false);
      await onUpdated();
    } catch (err: unknown) {
      onError(getApiErrorMessage(err) || 'Failed to accept settlement');
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 rounded-xl bg-secondary-50 p-4 text-sm">
        <div>
          <p className="text-secondary-500">Proposed Deduction</p>
          <p className="text-lg font-bold text-secondary-900 tabular-nums">
            {formatCurrency(escrow.proposedDeductionAmount ?? 0)}
          </p>
        </div>
        <div>
          <p className="text-secondary-500">Proposed Tenant Refund</p>
          <p className="text-lg font-bold text-primary-600 tabular-nums">
            {formatCurrency(escrow.proposedRefundAmount ?? depositAmount)}
          </p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-secondary-500 mb-1">Landlord Reason</p>
          <p className="text-secondary-800">{escrow.proposedReason}</p>
        </div>
      </div>

      {isLandlord && (
        <p className="text-sm text-secondary-600">
          Waiting for the tenant to accept this proposal or open a dispute.
        </p>
      )}

      {isTenant && !confirmAccept && (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setConfirmAccept(true)}
            disabled={submitting}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60 transition-colors"
          >
            <CheckCircle2 className="h-4 w-4" /> Accept Settlement
          </button>
          <button
            type="button"
            onClick={onToggleDispute}
            disabled={submitting}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-secondary-200 bg-white px-5 py-2.5 text-sm font-semibold text-secondary-700 hover:bg-secondary-50 transition-colors"
          >
            <Scale className="h-4 w-4" /> Open Dispute
          </button>
        </div>
      )}

      {isTenant && confirmAccept && (
        <div className="rounded-xl border border-primary-200 bg-primary-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm font-medium text-secondary-900">
            Confirm releasing the escrow deposit according to this proposal?
          </p>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={handleAccept}
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirm Release
            </button>
            <button
              type="button"
              onClick={() => setConfirmAccept(false)}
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
}
