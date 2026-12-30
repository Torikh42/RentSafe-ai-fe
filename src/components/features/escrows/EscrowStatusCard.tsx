import { CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { EscrowDetail } from '@/types/escrow';

interface EscrowStatusCardProps {
  escrow: EscrowDetail;
  formatCurrency: (amount: number) => string;
}

export function EscrowStatusCard({
  escrow,
  formatCurrency,
}: EscrowStatusCardProps) {
  const isPending = escrow.status === 'pending';
  const isHeld = escrow.status === 'held';
  const isReleased = escrow.status === 'released';
  const isRefunded = escrow.status === 'refunded';

  return (
    <div className="relative overflow-hidden rounded-2xl border border-secondary-100 bg-white p-6 shadow-sm">
      {/* Decorative background element */}
      <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-primary-50 opacity-50 blur-3xl" />

      <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-primary-50 p-2.5 text-primary-600">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-secondary-900">
                Escrow Security
              </h2>
              <p className="text-sm text-secondary-500">
                Funds are held safely by Midtrans
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border bg-white px-3 py-1.5 text-sm font-semibold">
            {isPending && (
              <>
                <Clock className="h-4 w-4 text-warning-500" />{' '}
                <span className="text-warning-700">Waiting for Payment</span>
              </>
            )}
            {isHeld && (
              <>
                <ShieldCheck className="h-4 w-4 text-primary-500" />{' '}
                <span className="text-primary-700">Funds Secured</span>
              </>
            )}
            {isReleased && (
              <>
                <CheckCircle2 className="h-4 w-4 text-success-500" />{' '}
                <span className="text-success-700">
                  Funds Released to Landlord
                </span>
              </>
            )}
            {isRefunded && (
              <>
                <CheckCircle2 className="h-4 w-4 text-success-500" />{' '}
                <span className="text-success-700">
                  Funds Refunded to Tenant
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex min-w-[200px] flex-col items-start gap-1 rounded-xl bg-secondary-50 p-4 md:items-end">
          <p className="text-xs font-bold tracking-wider text-secondary-500 uppercase">
            Secured Amount
          </p>
          <p className="text-3xl font-black text-secondary-900">
            {formatCurrency(escrow.amount)}
          </p>
          {escrow.fee > 0 && (
            <p className="text-xs font-semibold text-secondary-500">
              Including {formatCurrency(escrow.fee)} platform fee
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
