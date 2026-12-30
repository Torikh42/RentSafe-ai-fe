import Link from 'next/link';
import { ArrowLeft, Loader2, Scale } from 'lucide-react';
import type { DisputeDetail } from '@/types/dispute';
import {
  DISPUTE_STATUS_META,
  formatCurrency,
  formatDateTime,
} from './dispute-helpers';

export function DisputeCaseHeader({ dispute }: { dispute: DisputeDetail }) {
  const meta = DISPUTE_STATUS_META[dispute.status];

  return (
    <div>
      <Link
        href="/disputes"
        className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-secondary-500 hover:text-secondary-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Disputes
      </Link>

      <div className="space-y-4 rounded-2xl border border-secondary-100 bg-white p-6 shadow-sm">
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
          <p className="mt-2 text-xs text-secondary-600">
            Opened {formatDateTime(dispute.createdAt)} · Deposit Held:{' '}
            <span className="font-semibold text-secondary-700 tabular-nums">
              {formatCurrency(dispute.contract.depositAmount)}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export function DisputeMediationBanner({
  nextRound,
  mediating,
  onRequestMediation,
}: {
  nextRound: number;
  mediating: boolean;
  onRequestMediation: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-primary-200 bg-primary-50 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-base font-bold text-secondary-900">
          Ready for Round {nextRound} AI Mediation
        </h2>
        <p className="mt-0.5 text-sm text-secondary-700">
          RentSafe AI reviews messages, inspection comparisons, and uploaded
          evidence to propose a fair deposit split.
        </p>
      </div>
      <button
        type="button"
        onClick={onRequestMediation}
        disabled={mediating}
        className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60"
      >
        {mediating ? (
          <Loader2
            className="h-4 w-4 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
        ) : (
          <Scale className="h-4 w-4" aria-hidden="true" />
        )}
        Request AI Mediation
      </button>
    </div>
  );
}
