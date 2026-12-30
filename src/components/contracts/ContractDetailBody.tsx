import Link from 'next/link';
import { AIAnalysisSummary } from '@/components/contracts/AIAnalysisSummary';
import { ContractPaperViewer } from '@/components/contracts/ContractPaperViewer';
import { ContractStickyActions } from '@/components/contracts/ContractStickyActions';
import type { Contract } from '@/types/contract';

const STATUS_LABELS: Record<Contract['status'], string> = {
  draft: 'Draft Digital',
  pending_signature: 'Menunggu Tanda Tangan',
  pending_payment: 'Menunggu Pembayaran',
  active: 'Kontrak Aktif',
  completed: 'Selesai',
  expired: 'Kedaluwarsa',
  terminated: 'Dihentikan',
};

function computeContractViewState(
  contract: Contract,
  fairness: { score: number; summary: string } | undefined,
  currentUserId?: string
) {
  const isUserTenant = contract.tenantId === currentUserId;
  const isUserLandlord = contract.landlordId === currentUserId;
  const hasUserSigned = isUserTenant
    ? contract.signedByTenant
    : isUserLandlord
      ? contract.signedByLandlord
      : false;
  const canUserSign =
    Boolean(contract.contractText) &&
    ((isUserTenant && !contract.signedByTenant) ||
      (isUserLandlord && !contract.signedByLandlord));

  const score = fairness?.score || contract.fairnessScore || 50;
  return {
    isUserLandlord,
    hasUserSigned,
    canUserSign,
    score,
    strokeDashoffset: 364.4 - (364.4 * score) / 100,
    summary:
      fairness?.summary ||
      'AI sedang menganalisis dokumen untuk memastikan kesepakatan berimbang sesuai ketentuan KUHPerdata.',
    initialPayment: contract.monthlyRent + contract.depositAmount,
  };
}

export function ContractDetailBody({
  contract,
  property,
  fairness,
  currentUserId,
  actionLoading,
  onGenerate,
  onSign,
}: {
  contract: Contract;
  property: { id: string; name: string } | null;
  fairness: { score: number; summary: string } | undefined;
  currentUserId?: string;
  actionLoading: boolean;
  onGenerate: () => Promise<void>;
  onSign: () => Promise<void>;
}) {
  const view = computeContractViewState(contract, fairness, currentUserId);

  return (
    <div className="space-y-6 pb-32">
      <div className="flex items-center justify-between border-b border-secondary-200 pb-4">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-secondary-600 uppercase tracking-wide">
            <Link href="/dashboard" className="hover:text-primary-700">
              Dashboard
            </Link>
            <span aria-hidden="true">/</span>
            <span>Kontrak</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-primary-900 mt-1">
            Kontrak Sewa #{contract.id.substring(9, 14).toUpperCase()}
          </h1>
        </div>
        <div className="font-mono text-xs text-secondary-500">
          ID: {contract.id}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-6">
          <AIAnalysisSummary
            score={view.score}
            strokeDashoffset={view.strokeDashoffset}
            summary={view.summary}
            initialPayment={view.initialPayment}
            property={property}
          />
        </div>
        <div className="lg:col-span-8">
          <ContractPaperViewer
            statusLabel={STATUS_LABELS[contract.status]}
            contractText={contract.contractText}
          />
        </div>
      </div>

      <ContractStickyActions
        status={contract.status}
        signedByTenant={contract.signedByTenant}
        signedByLandlord={contract.signedByLandlord}
        isUserLandlord={view.isUserLandlord}
        hasContractText={Boolean(contract.contractText)}
        canUserSign={view.canUserSign}
        hasUserSigned={view.hasUserSigned}
        actionLoading={actionLoading}
        contractId={contract.id}
        onGenerate={onGenerate}
        onSign={onSign}
      />
    </div>
  );
}
