'use client';

import { useState } from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useDisputeActions } from '@/hooks/queries/use-disputes';
import { getApiErrorMessage } from '@/lib/api-error';
import { DisputeDetail } from '@/types/dispute';
import { formatCurrency } from './dispute-helpers';

interface AdminResolutionPanelProps {
  dispute: DisputeDetail;
  onUpdated: () => Promise<void>;
  onError: (msg: string | null) => void;
}

export function AdminResolutionPanel({
  dispute,
  onUpdated,
  onError,
}: AdminResolutionPanelProps) {
  const { adminResolve } = useDisputeActions(dispute.id);
  const depositAmount = dispute.contract.depositAmount;
  const [deductionInput, setDeductionInput] = useState('0');
  const [reasoning, setReasoning] = useState('');
  const [confirming, setConfirming] = useState(false);
  const submitting = adminResolve.isPending;

  const numericDeduction = Number(deductionInput);
  const clampedDeduction = Number.isFinite(numericDeduction)
    ? Math.max(0, Math.min(depositAmount, Math.round(numericDeduction)))
    : 0;
  const previewRefund = depositAmount - clampedDeduction;

  const handleResolve = async () => {
    if (reasoning.trim().length < 10) {
      onError('Admin reasoning must be at least 10 characters.');
      return;
    }
    try {
      onError(null);
      await adminResolve.mutateAsync({
        deductionAmount: clampedDeduction,
        reasoning: reasoning.trim(),
      });
      setConfirming(false);
      await onUpdated();
    } catch (err: unknown) {
      onError(getApiErrorMessage(err) || 'Failed to issue binding decision');
    }
  };

  return (
    <section className="rounded-2xl border border-error-500/30 bg-white p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <ShieldAlert className="h-5 w-5 text-error-600" />
        <h2 className="text-lg font-bold text-secondary-900">
          Admin Binding Resolution
        </h2>
      </div>
      <p className="text-sm text-secondary-600">
        Both AI mediation rounds were exhausted. Issue a final binding split for
        the {formatCurrency(depositAmount)} security deposit.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="admin-deduction"
            className="block text-sm font-semibold text-secondary-700 mb-1"
          >
            Binding Deduction Amount (IDR)
          </label>
          <input
            id="admin-deduction"
            type="number"
            min={0}
            max={depositAmount}
            value={deductionInput}
            onChange={(e) => setDeductionInput(e.target.value)}
            className="w-full rounded-xl border border-secondary-200 px-3 py-2 text-sm text-secondary-900"
            required
          />
        </div>
        <div className="rounded-xl bg-primary-50 px-4 py-2.5 flex flex-col justify-center">
          <span className="text-xs font-medium text-primary-700">
            Binding Tenant Refund
          </span>
          <span className="text-lg font-bold text-primary-700 tabular-nums">
            {formatCurrency(previewRefund)}
          </span>
        </div>
      </div>

      <div>
        <label
          htmlFor="admin-reasoning"
          className="block text-sm font-semibold text-secondary-700 mb-1"
        >
          Binding Decision Reasoning
        </label>
        <textarea
          id="admin-reasoning"
          rows={3}
          value={reasoning}
          onChange={(e) => setReasoning(e.target.value)}
          placeholder="Document the factual basis and deposit allocation reasoning (min 10 characters)."
          className="w-full rounded-xl border border-secondary-200 px-3 py-2 text-sm text-secondary-900"
          required
        />
      </div>

      {!confirming ? (
        <button
          type="button"
          onClick={() => {
            if (reasoning.trim().length < 10) {
              onError('Admin reasoning must be at least 10 characters.');
              return;
            }
            onError(null);
            setConfirming(true);
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-error-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-error-700 transition-colors"
        >
          Issue Binding Decision
        </button>
      ) : (
        <div className="rounded-xl border border-error-500/30 bg-error-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm font-medium text-secondary-900">
            This will permanently settle the escrow and close the dispute.
            Continue?
          </p>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResolve}
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-error-600 px-4 py-2 text-sm font-semibold text-white hover:bg-error-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirm Binding Decision
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={submitting}
              className="cursor-pointer rounded-lg border border-secondary-200 bg-white px-4 py-2 text-sm font-medium text-secondary-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
