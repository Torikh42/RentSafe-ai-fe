'use client';

import { useMyContracts } from '@/hooks/queries/use-contracts';
import { getApiErrorMessage } from '@/lib/api-error';
import { useSession } from '@/lib/auth-client';
import {
  Loader2,
  FileText,
  Home,
  User,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

export default function ContractsPage() {
  const { data: session, isPending: sessionPending } = useSession();
  const userRole = (session?.user as { role?: string })?.role ?? 'tenant';

  const {
    data: contracts = [],
    isLoading,
    error,
    refetch,
  } = useMyContracts(Boolean(session));

  if (sessionPending || isLoading)
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );

  if (error)
    return (
      <div className="rounded-xl border border-error-200 bg-error-50 p-6 text-center text-error-700">
        <p className="font-semibold">{getApiErrorMessage(error)}</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 rounded-lg bg-error-100 px-4 py-2 text-sm font-medium hover:bg-error-200"
        >
          Try Again
        </button>
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">
          Rental Contracts
        </h1>
        <p className="mt-1 text-sm text-secondary-500">
          {userRole === 'landlord'
            ? 'Manage your AI-generated smart contracts'
            : 'View and sign your rental agreements'}
        </p>
      </div>

      {contracts.length === 0 ? (
        <div className="rounded-2xl border border-secondary-100 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary-50">
            <FileText className="h-6 w-6 text-secondary-400" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-secondary-900">
            No contracts found
          </h3>
          <p className="mt-2 text-sm text-secondary-500">
            {userRole === 'landlord'
              ? 'Contracts will appear here once bookings are approved.'
              : 'Approved booking contracts will appear here for you to sign.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {contracts.map((contract) => (
            <div
              key={contract.id}
              className="rounded-2xl border border-secondary-100 bg-white p-6 shadow-sm transition-all hover:shadow-md"
            >
              <div className="flex flex-col justify-between gap-6 md:flex-row">
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        contract.status === 'active'
                          ? 'bg-success-50 text-success-700'
                          : contract.status === 'completed'
                            ? 'bg-primary-50 text-primary-700'
                            : contract.status === 'pending_signature' ||
                                contract.status === 'pending_payment' ||
                                contract.status === 'draft'
                              ? 'bg-warning-50 text-warning-700'
                              : 'bg-secondary-100 text-secondary-700'
                      }`}
                    >
                      {contract.status === 'active' ||
                      contract.status === 'completed' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : contract.status === 'pending_signature' ||
                        contract.status === 'pending_payment' ? (
                        <Clock className="h-3.5 w-3.5" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5" />
                      )}
                      <span className="capitalize">
                        {contract.status.replace('_', ' ')}
                      </span>
                    </span>
                    <span className="text-xs text-secondary-500">
                      Generated {formatDate(contract.createdAt)}
                    </span>
                  </div>

                  <div>
                    <h3 className="flex items-center gap-2 text-lg font-bold text-secondary-900">
                      <Home className="h-5 w-5 text-secondary-400" />
                      {contract.property?.name || 'Unknown Property'}
                    </h3>
                    <p className="mt-1 pl-7 text-sm text-secondary-500">
                      {contract.property?.address}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 border-t border-secondary-100 pt-4 md:grid-cols-2">
                    <div>
                      {(() => {
                        const isL = userRole === 'landlord';
                        const party = isL ? contract.tenant : contract.landlord;
                        return (
                          <>
                            <p className="mb-1 text-xs font-semibold text-secondary-500 uppercase">
                              {isL ? 'Tenant' : 'Landlord'} Details
                            </p>
                            <div className="flex items-center gap-2 text-sm text-secondary-900">
                              <User className="h-4 w-4 text-secondary-400" />
                              <span className="font-medium">
                                {party?.name ||
                                  (isL ? 'Unknown Tenant' : 'Unknown Landlord')}
                              </span>
                            </div>
                            <p className="mt-0.5 pl-6 text-sm text-secondary-500">
                              {party?.email}
                            </p>
                          </>
                        );
                      })()}
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold text-secondary-500 uppercase">
                        Contract Period
                      </p>
                      <div className="flex items-center gap-2 text-sm font-medium text-secondary-900">
                        <Clock className="h-4 w-4 text-secondary-400" />
                        {formatDate(contract.startDate)} -{' '}
                        {formatDate(contract.endDate)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex min-w-[160px] items-center justify-center border-t border-secondary-100 pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-6">
                  <Link
                    href={`/contracts/${contract.id}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary-50 px-4 py-2.5 text-sm font-semibold text-primary-700 transition-all hover:bg-primary-100"
                  >
                    <FileText className="h-4 w-4" /> View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
