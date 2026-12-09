'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useOpenDispute } from '@/hooks/queries/use-disputes';
import { getApiErrorMessage } from '@/lib/api-error';

interface SettlementDisputeFormProps {
  contractId: string;
  inspectionId?: string | null;
  onCancel: () => void;
  onError: (msg: string | null) => void;
}

export function SettlementDisputeForm({
  contractId,
  inspectionId,
  onCancel,
  onError,
}: SettlementDisputeFormProps) {
  const router = useRouter();
  const openDispute = useOpenDispute();
  const [reason, setReason] = useState('');
  const submitting = openDispute.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 10) {
      onError('Dispute reason must be at least 10 characters.');
      return;
    }
    try {
      onError(null);
      const created = await openDispute.mutateAsync({
        contractId,
        reason: reason.trim(),
        ...(inspectionId ? { inspectionId } : {}),
      });
      router.push(`/disputes/${created.id}`);
    } catch (err: unknown) {
      onError(getApiErrorMessage(err) || 'Failed to open dispute');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-secondary-200 bg-secondary-50 p-4 space-y-3"
    >
      <label
        htmlFor="dispute-reason"
        className="block text-sm font-semibold text-secondary-800"
      >
        Why are you disputing this deposit?
      </label>
      <textarea
        id="dispute-reason"
        rows={3}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Describe the discrepancy or damage assessment you disagree with (min 10 characters)."
        className="w-full rounded-xl border border-secondary-200 bg-white px-3 py-2 text-sm text-secondary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
        required
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-secondary-900 px-4 py-2 text-sm font-semibold text-white hover:bg-secondary-800 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Submit Dispute
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="cursor-pointer rounded-lg border border-secondary-200 bg-white px-4 py-2 text-sm font-medium text-secondary-700 hover:bg-secondary-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
