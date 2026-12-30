'use client';

import { use } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSession } from '@/lib/auth-client';
import { useContractDetail } from '@/hooks/queries/use-contracts';
import { usePropertyDetail } from '@/hooks/use-property-discovery';
import { getApiErrorMessage } from '@/lib/api-error';
import type { Contract } from '@/types/contract';

const PaymentCheckout = dynamic(
  () =>
    import('@/components/features/escrows/PaymentCheckout').then(
      (mod) => mod.PaymentCheckout
    ),
  {
    ssr: false,
    loading: () => <PayContractLoading />,
  }
);

interface PayContractPageProps {
  params: Promise<{ id: string }>;
}

function PayContractLoading() {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent-500 border-t-transparent" />
      <p className="mt-4 font-mono text-xs tracking-widest text-secondary-500 uppercase">
        Memuat Detail Pembayaran...
      </p>
    </div>
  );
}

function PayContractMessage({
  id,
  title,
  message,
  ctaLabel,
  titleClassName,
}: {
  id: string;
  title: string;
  message: string;
  ctaLabel: string;
  titleClassName: string;
}) {
  return (
    <div className="mx-auto max-w-xl py-12 text-center">
      <h2 className={`mb-4 font-display text-2xl font-bold ${titleClassName}`}>
        {title}
      </h2>
      <p className="mb-8 text-secondary-600">{message}</p>
      <Link
        href={`/contracts/${id}`}
        className="inline-block rounded-lg bg-primary px-6 py-3 text-sm font-bold text-white"
      >
        {ctaLabel}
      </Link>
    </div>
  );
}

function PayCheckoutShell({
  id,
  contract,
  property,
  tenantName,
  tenantEmail,
}: {
  id: string;
  contract: Contract;
  property: { id: string; name: string; address: string };
  tenantName: string;
  tenantEmail: string;
}) {
  return (
    <div className="pb-32">
      <div className="mb-8 flex items-center justify-between border-b border-secondary-200 pb-4">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wide text-secondary-600 uppercase">
            <Link href="/dashboard" className="hover:text-primary-700">
              Dashboard
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={`/contracts/${id}`} className="hover:text-primary-700">
              Kontrak
            </Link>
            <span aria-hidden="true">/</span>
            <span>Pembayaran</span>
          </div>
        </div>
        <Link
          href={`/contracts/${id}`}
          className="text-sm font-semibold text-primary-600 hover:text-primary-800"
        >
          Kembali ke Kontrak
        </Link>
      </div>
      <PaymentCheckout
        contract={contract}
        property={property}
        tenantName={tenantName}
        tenantEmail={tenantEmail}
      />
    </div>
  );
}

function resolvePayUserMeta(
  user?: { name?: string | null; email?: string | null } | null
) {
  return {
    tenantName: user?.name ?? 'Penyewa',
    tenantEmail: user?.email ?? '',
  };
}

function usePayContractLoader(id: string) {
  const { data: session, isPending } = useSession();
  const contractQuery = useContractDetail(id, Boolean(session));
  const contract = contractQuery.data ?? null;
  const propertyQuery = usePropertyDetail(contract?.propertyId ?? null);

  const queryError = contractQuery.error ?? propertyQuery.error;
  const userMeta = resolvePayUserMeta(session?.user);

  return {
    isLoading: isPending || contractQuery.isLoading || propertyQuery.isLoading,
    contract,
    property: propertyQuery.data?.data ?? null,
    errorMessage: queryError ? getApiErrorMessage(queryError) : null,
    ...userMeta,
  };
}

export default function PayContractPage({ params }: PayContractPageProps) {
  const { id } = use(params);
  const state = usePayContractLoader(id);

  if (state.isLoading) return <PayContractLoading />;

  if (state.errorMessage || !state.contract || !state.property) {
    return (
      <PayContractMessage
        id={id}
        title="Kontrak Tidak Ditemukan"
        message={state.errorMessage ?? 'Kontrak atau properti tidak terdaftar.'}
        ctaLabel="Kembali ke Kontrak"
        titleClassName="text-primary"
      />
    );
  }

  if (state.contract.status === 'active') {
    return (
      <PayContractMessage
        id={id}
        title="Kontrak Sudah Aktif"
        message="Pembayaran untuk kontrak ini telah berhasil diproses."
        ctaLabel="Lihat Kontrak"
        titleClassName="text-success-700"
      />
    );
  }

  return (
    <PayCheckoutShell
      id={id}
      contract={state.contract}
      property={state.property}
      tenantName={state.tenantName}
      tenantEmail={state.tenantEmail}
    />
  );
}
