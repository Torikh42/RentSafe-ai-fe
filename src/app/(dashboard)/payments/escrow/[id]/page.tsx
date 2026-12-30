'use client';

import { useEscrowDetail } from '@/hooks/queries/use-payments';
import { getApiErrorMessage } from '@/lib/api-error';
import { useSession } from '@/lib/auth-client';
import { Loader2, ArrowLeft, Home, User, FileText } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { EscrowStatusCard } from '@/components/features/escrows/EscrowStatusCard';
import { EscrowTimeline } from '@/components/features/escrows/EscrowTimeline';
import { EscrowSettlementPanel } from '@/components/features/escrows/EscrowSettlementPanel';

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function EscrowDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: session, isPending: sessionPending } = useSession();

  const {
    data: escrow = null,
    isLoading,
    error,
    refetch,
  } = useEscrowDetail(id, Boolean(session && id));

  const loadEscrow = async () => {
    await refetch();
  };

  if (sessionPending || isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (error || !escrow) {
    return (
      <div className="mx-auto mt-8 max-w-3xl rounded-xl border border-error-200 bg-error-50 p-6 text-center text-error-700">
        <p className="font-semibold">
          {error ? getApiErrorMessage(error) : 'Escrow not found'}
        </p>
        <Link
          href="/payments"
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-error-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Payments
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div>
        <Link
          href="/payments"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-secondary-500 transition-colors hover:text-secondary-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Payments
        </Link>
        <h1 className="text-2xl font-bold text-secondary-900">
          Escrow Details
        </h1>
        <p className="mt-1 text-sm text-secondary-500">ID: {escrow.id}</p>
      </div>

      <EscrowStatusCard escrow={escrow} formatCurrency={formatCurrency} />

      <EscrowSettlementPanel
        escrow={escrow}
        currentUserId={session?.user?.id ?? ''}
        onUpdated={loadEscrow}
        formatCurrency={formatCurrency}
      />

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <EscrowTimeline escrow={escrow} formatDate={formatDate} />

        {/* Contract Info Summary */}
        <div className="mt-6 rounded-2xl border border-secondary-100 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-bold text-secondary-900">
            Related Contract
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-secondary-100 pb-3">
              <div className="flex items-center gap-2 text-secondary-600">
                <FileText className="h-4 w-4" />
                <span className="text-sm font-semibold">Contract Status</span>
              </div>
              <span className="text-sm font-bold text-secondary-900 capitalize">
                {escrow.contract.status.replace('_', ' ')}
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-secondary-100 pb-3">
              <div className="flex items-center gap-2 text-secondary-600">
                <Home className="h-4 w-4" />
                <span className="text-sm font-semibold">Monthly Rent</span>
              </div>
              <span className="text-sm font-bold text-secondary-900">
                {formatCurrency(escrow.contract.monthlyRent)}
              </span>
            </div>

            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2 text-secondary-600">
                <User className="h-4 w-4" />
                <span className="text-sm font-semibold">Deposit Amount</span>
              </div>
              <span className="text-sm font-bold text-secondary-900">
                {formatCurrency(escrow.contract.depositAmount)}
              </span>
            </div>
          </div>

          <Link
            href={`/contracts/${escrow.contractId}`}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-secondary-50 px-4 py-2.5 text-sm font-semibold text-secondary-700 transition-all hover:bg-secondary-100"
          >
            View Full Contract <FileText className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
