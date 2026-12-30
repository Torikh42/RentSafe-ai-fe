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
      <div className="mb-3 flex items-center gap-2 text-success-700">
        <CheckCircle2 className="h-5 w-5" />
        <h3 className="text-lg font-bold text-secondary-900">
          Deposit Settlement Completed
        </h3>
      </div>
      <div className="grid gap-4 rounded-xl bg-secondary-50 p-4 text-sm sm:grid-cols-2">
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
    <section className="flex flex-col gap-4 rounded-2xl border border-warning-500/30 bg-warning-50 p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <Scale className="mt-0.5 h-5 w-5 shrink-0 text-warning-700" />
        <div>
          <h3 className="text-base font-bold text-secondary-900">
            Deposit Under Dispute
          </h3>
          <p className="mt-1 text-sm text-secondary-700">
            Settlement is paused while the dispute is mediated.
          </p>
        </div>
      </div>
      <Link
        href="/disputes"
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-secondary-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-secondary-800"
      >
        View Disputes <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}
