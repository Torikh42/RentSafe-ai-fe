import Link from 'next/link';
import { ArrowRight, CheckCircle2, Scale } from 'lucide-react';

export function SettledSummaryCard({
  finalDeduction,
  finalRefund,
  formatCurrency,
}: {
  finalDeduction: number;
  finalRefund: number;
  formatCurrency: (amount: number) => string;
}) {
  return (
    <section className="rounded-2xl border border-success-500/30 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2 text-success-700 mb-3">
        <CheckCircle2 className="h-5 w-5" />
        <h3 className="text-lg font-bold text-secondary-900">
          Deposit Settlement Completed
        </h3>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 rounded-xl bg-secondary-50 p-4 text-sm">
        <div>
          <p className="text-secondary-500">Landlord Deduction</p>
          <p className="text-lg font-bold text-secondary-900 tabular-nums">
            {formatCurrency(finalDeduction)}
          </p>
        </div>
        <div>
          <p className="text-secondary-500">Tenant Refund</p>
          <p className="text-lg font-bold text-primary-600 tabular-nums">
            {formatCurrency(finalRefund)}
          </p>
        </div>
      </div>
    </section>
  );
}

export function DisputedNoticeCard() {
  return (
    <section className="rounded-2xl border border-warning-500/30 bg-warning-50 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-start gap-3">
        <Scale className="h-5 w-5 text-warning-700 mt-0.5 shrink-0" />
        <div>
          <h3 className="text-base font-bold text-secondary-900">
            Deposit Under Dispute
          </h3>
          <p className="text-sm text-secondary-700 mt-1">
            Settlement is paused while the dispute is mediated.
          </p>
        </div>
      </div>
      <Link
        href="/disputes"
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-secondary-800 transition-colors shrink-0"
      >
        View Disputes <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}
