'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useSession } from '@/lib/auth-client';
import {
  useContractDetail,
  useContractFairness,
  useGenerateContract,
  useSignContract,
} from '@/hooks/queries/use-contracts';
import { usePropertyDetail } from '@/hooks/use-property-discovery';
import { getApiErrorMessage } from '@/lib/api-error';
import { ContractDetailBody } from '@/components/contracts/ContractDetailBody';

interface ContractPageProps {
  params: Promise<{ id: string }>;
}

function ContractLoadingView() {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent-500 border-t-transparent" />
      <p className="mt-4 font-mono text-xs tracking-widest text-secondary-500 uppercase">
        Memuat Kontrak...
      </p>
    </div>
  );
}

function ContractErrorView({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-xl py-12 text-center">
      <h2 className="mb-4 font-display text-2xl font-bold text-primary">
        Kontrak Tidak Ditemukan
      </h2>
      <p className="mb-8 text-secondary-600">{message}</p>
      <Link
        href="/dashboard"
        className="inline-block rounded-lg bg-primary px-6 py-3 text-sm font-bold text-white"
      >
        Kembali ke Dashboard
      </Link>
    </div>
  );
}

function useContractLoader(id: string) {
  const { data: session, isPending } = useSession();
  const contractQuery = useContractDetail(id, Boolean(session));
  const contract = contractQuery.data ?? null;
  const propertyQuery = usePropertyDetail(contract?.propertyId ?? null);
  const fairnessQuery = useContractFairness(id, Boolean(session && contract));

  return {
    isLoading: isPending || contractQuery.isLoading,
    contract,
    property: propertyQuery.data?.data ?? null,
    fairness: fairnessQuery.data,
    queryError: contractQuery.error
      ? getApiErrorMessage(contractQuery.error)
      : '',
    userId: session?.user?.id,
  };
}

export default function ContractPage({ params }: ContractPageProps) {
  const { id } = use(params);
  const state = useContractLoader(id);
  const signMutation = useSignContract(id);
  const generateMutation = useGenerateContract(id);
  const [actionError, setActionError] = useState('');

  if (state.isLoading) return <ContractLoadingView />;

  if (state.queryError || actionError || !state.contract) {
    return (
      <ContractErrorView
        message={actionError || state.queryError || 'Kontrak tidak terdaftar.'}
      />
    );
  }

  const { contract } = state;
  const runContractAction = async (
    action: () => Promise<unknown>,
    fallbackMessage: string
  ) => {
    setActionError('');
    try {
      await action();
    } catch (err: unknown) {
      setActionError(getApiErrorMessage(err) || fallbackMessage);
    }
  };

  return (
    <ContractDetailBody
      contract={contract}
      property={state.property}
      fairness={state.fairness}
      currentUserId={state.userId}
      actionLoading={signMutation.isPending || generateMutation.isPending}
      onGenerate={() =>
        runContractAction(
          () => generateMutation.mutateAsync(contract.bookingId),
          'Gagal menghasilkan kontrak'
        )
      }
      onSign={() =>
        runContractAction(
          () => signMutation.mutateAsync(),
          'Gagal menandatangani kontrak'
        )
      }
    />
  );
}
