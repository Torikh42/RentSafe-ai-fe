'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { api } from '@/lib/api';
import { InspectionResponse } from '@/types/inspection';

interface SettlementProposalFormProps {
  escrowId: string;
  propertyId: string;
  depositAmount: number;
  formatCurrency: (amount: number) => string;
  onSuccess: () => Promise<void> | void;
  onError: (msg: string | null) => void;
}

export function SettlementProposalForm({
  escrowId,
  propertyId,
  depositAmount,
  formatCurrency,
  onSuccess,
  onError,
}: SettlementProposalFormProps) {
  const [deductionInput, setDeductionInput] = useState('0');
  const [reason, setReason] = useState('');
  const [inspectionId, setInspectionId] = useState('');
  const [postInspections, setPostInspections] = useState<InspectionResponse[]>(
    []
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void api.inspections
      .getByProperty(propertyId)
      .then((items) => {
        if (!cancelled) {
          setPostInspections(
            items.filter((i) => i.type === 'post' && i.status === 'completed')
          );
        }
      })
      .catch(() => {
        // Inspection attachment is optional for settlement proposals
      });
    return () => {
      cancelled = true;
    };
  }, [propertyId]);

  const numericDeduction = Number(deductionInput);
  const clampedDeduction = Number.isFinite(numericDeduction)
    ? Math.max(0, Math.min(depositAmount, Math.round(numericDeduction)))
    : 0;
  const previewRefund = depositAmount - clampedDeduction;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      onError('Please explain the deduction or full refund reason.');
      return;
    }
    try {
      setSubmitting(true);
      onError(null);
      await api.escrows.proposeSettlement(escrowId, {
        deductionAmount: clampedDeduction,
        reason: reason.trim(),
        ...(inspectionId ? { inspectionId } : {}),
      });
      await onSuccess();
    } catch (err: unknown) {
      onError(
        err instanceof Error ? err.message : 'Failed to propose settlement'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-secondary-600">
        Propose how the {formatCurrency(depositAmount)} security deposit should
        be settled at move-out.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="deduction-amount"
            className="block text-sm font-semibold text-secondary-700 mb-1"
          >
            Deduction Amount (IDR)
          </label>
          <input
            id="deduction-amount"
            type="number"
            min={0}
            max={depositAmount}
            value={deductionInput}
            onChange={(e) => setDeductionInput(e.target.value)}
            className="w-full rounded-xl border border-secondary-200 px-3 py-2 text-sm text-secondary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            required
          />
        </div>
        <div className="rounded-xl bg-primary-50 px-4 py-2.5 flex flex-col justify-center">
          <span className="text-xs font-medium text-primary-700">
            Tenant Refund Preview
          </span>
          <span className="text-lg font-bold text-primary-700 tabular-nums">
            {formatCurrency(previewRefund)}
          </span>
        </div>
      </div>

      {postInspections.length > 0 && (
        <div>
          <label
            htmlFor="checkout-inspection"
            className="block text-sm font-semibold text-secondary-700 mb-1"
          >
            Check-out Inspection (Optional)
          </label>
          <select
            id="checkout-inspection"
            value={inspectionId}
            onChange={(e) => setInspectionId(e.target.value)}
            className="w-full rounded-xl border border-secondary-200 px-3 py-2 text-sm text-secondary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            <option value="">None selected</option>
            {postInspections.map((insp) => (
              <option key={insp.id} value={insp.id}>
                {insp.id.slice(0, 8)} -{' '}
                {new Date(insp.createdAt).toLocaleDateString('en-US')}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label
          htmlFor="proposal-reason"
          className="block text-sm font-semibold text-secondary-700 mb-1"
        >
          Reason & Breakdown
        </label>
        <textarea
          id="proposal-reason"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Describe room condition, repair costs, or confirm full deposit refund."
          className="w-full rounded-xl border border-secondary-200 px-3 py-2 text-sm text-secondary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          required
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        Send Settlement Proposal
      </button>
    </form>
  );
}
