'use client';

import { useMyPayments } from '@/hooks/queries/use-payments';
import { getApiErrorMessage } from '@/lib/api-error';
import { useSession } from '@/lib/auth-client';
import {
  Loader2,
  CreditCard,
  ExternalLink,
  Receipt,
  CheckCircle2,
  AlertCircle,
  Clock,
} from 'lucide-react';
import Link from 'next/link';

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

export default function PaymentsPage() {
  const { data: session, isPending: sessionPending } = useSession();
  const {
    data: payments = [],
    isLoading,
    error,
    refetch,
  } = useMyPayments(Boolean(session));

  if (sessionPending || isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto mt-8 max-w-3xl rounded-xl border border-error-200 bg-error-50 p-6 text-center text-error-700">
        <p className="font-semibold">{getApiErrorMessage(error)}</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 rounded-lg bg-error-100 px-4 py-2 text-sm font-medium transition-colors hover:bg-error-200"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">
          Payment History
        </h1>
        <p className="mt-1 text-sm text-secondary-500">
          View all your transactions and their status
        </p>
      </div>

      {payments.length === 0 ? (
        <div className="rounded-2xl border border-secondary-100 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary-50">
            <Receipt className="h-6 w-6 text-secondary-400" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-secondary-900">
            No payments found
          </h3>
          <p className="mt-2 text-sm text-secondary-500">
            Your transaction history will appear here once you make or receive
            payments.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {payments.map((payment) => (
            <div
              key={payment.id}
              className="group rounded-2xl border border-secondary-100 bg-white p-6 shadow-sm transition-all hover:border-primary-100 hover:shadow-md"
            >
              <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                <div className="flex items-start gap-4">
                  <div
                    className={`rounded-xl p-3 ${payment.status === 'success' ? 'bg-success-50 text-success-700' : payment.status === 'pending' ? 'bg-warning-50 text-warning-700' : 'bg-error-50 text-error-700'}`}
                  >
                    {payment.status === 'success' ? (
                      <CheckCircle2 className="h-6 w-6" />
                    ) : payment.status === 'pending' ? (
                      <Clock className="h-6 w-6" />
                    ) : (
                      <AlertCircle className="h-6 w-6" />
                    )}
                  </div>
                  <div>
                    <h3 className="flex items-center gap-2 text-base font-bold text-secondary-900 capitalize">
                      {payment.type} Payment
                    </h3>
                    <p className="mt-0.5 flex items-center gap-2 text-sm text-secondary-500">
                      <CreditCard className="h-3.5 w-3.5" />
                      {payment.paymentMethod || 'Midtrans'} •{' '}
                      {formatDate(payment.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex w-full flex-col items-start gap-2 border-t border-secondary-100 pt-4 md:w-auto md:items-end md:border-t-0 md:pt-0">
                  <span
                    className={`text-lg font-bold ${payment.status === 'success' ? 'text-success-600' : 'text-secondary-900'}`}
                  >
                    {formatCurrency(payment.amount)}
                  </span>

                  {payment.escrowId && (
                    <Link
                      href={`/payments/escrow/${payment.escrowId}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 transition-colors hover:text-primary-700"
                    >
                      View Escrow Detail{' '}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
