'use client';

import { useState } from 'react';
import { AlertCircle, Scale, ShieldCheck } from 'lucide-react';
import { EscrowDetail } from '@/types/escrow';
import { ProposedSettlementView } from './ProposedSettlementView';
import { SettlementDisputeForm } from './SettlementDisputeForm';
import { SettlementProposalForm } from './SettlementProposalForm';
import {
  DisputedNoticeCard,
  SettledSummaryCard,
} from './SettlementStatusCards';

interface EscrowSettlementPanelProps {
  escrow: EscrowDetail;
  currentUserId: string;
  onUpdated: () => Promise<void> | void;
  formatCurrency: (amount: number) => string;
}

function HeldSettlementBody({
  escrow,
  isLandlord,
  isTenant,
  settlementStatus,
  depositAmount,
  showDisputeForm,
  onToggleDispute,
  onCancelDispute,
  onUpdated,
  onError,
  formatCurrency,
}: {
  escrow: EscrowDetail;
  isLandlord: boolean;
  isTenant: boolean;
  settlementStatus: string;
  depositAmount: number;
  showDisputeForm: boolean;
  onToggleDispute: () => void;
  onCancelDispute: () => void;
  onUpdated: () => Promise<void> | void;
  onError: (msg: string | null) => void;
  formatCurrency: (amount: number) => string;
}) {
  if (settlementStatus === 'none' && isLandlord) {
    return (
      <SettlementProposalForm
        escrowId={escrow.id}
        propertyId={escrow.contract.propertyId}
        depositAmount={depositAmount}
        formatCurrency={formatCurrency}
        onSuccess={onUpdated}
        onError={onError}
      />
    );
  }

  return (
    <>
      {settlementStatus === 'proposed' && (
        <ProposedSettlementView
          escrow={escrow}
          isLandlord={isLandlord}
          isTenant={isTenant}
          depositAmount={depositAmount}
          formatCurrency={formatCurrency}
          onUpdated={onUpdated}
          onToggleDispute={onToggleDispute}
          onError={onError}
        />
      )}

      {settlementStatus === 'none' && isTenant && (
        <div className="space-y-3">
          <p className="text-sm text-secondary-600">
            Deposit is held in escrow. Wait for your landlord to submit a
            move-out settlement proposal, or open a dispute if there is a
            disagreement.
          </p>
          <button
            type="button"
            onClick={onToggleDispute}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-secondary-200 bg-white px-4 py-2 text-sm font-semibold text-secondary-700 hover:bg-secondary-50 transition-colors"
          >
            <Scale className="h-4 w-4" /> Open Dispute
          </button>
        </div>
      )}

      {showDisputeForm && isTenant && (
        <SettlementDisputeForm
          contractId={escrow.contractId}
          inspectionId={escrow.proposedInspectionId}
          onCancel={onCancelDispute}
          onError={onError}
        />
      )}
    </>
  );
}

export function EscrowSettlementPanel({
  escrow,
  currentUserId,
  onUpdated,
  formatCurrency,
}: EscrowSettlementPanelProps) {
  const depositAmount = escrow.contract.depositAmount;
  const isLandlord = currentUserId === escrow.contract.landlordId;
  const isTenant = currentUserId === escrow.contract.tenantId;
  const settlementStatus = escrow.settlementStatus ?? 'none';

  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (
    settlementStatus === 'settled' ||
    escrow.status === 'released' ||
    escrow.status === 'refunded'
  ) {
    const finalDeduction = escrow.settledDeductionAmount ?? 0;
    return (
      <SettledSummaryCard
        finalDeduction={finalDeduction}
        finalRefund={
          escrow.settledRefundAmount ?? depositAmount - finalDeduction
        }
        formatCurrency={formatCurrency}
      />
    );
  }

  if (settlementStatus === 'disputed') return <DisputedNoticeCard />;
  if (escrow.status !== 'held' || (!isLandlord && !isTenant)) return null;

  return (
    <section className="rounded-2xl border border-secondary-100 bg-white p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-primary-600" />
        <h3 className="text-lg font-bold text-secondary-900">
          Deposit Settlement
        </h3>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <HeldSettlementBody
        escrow={escrow}
        isLandlord={isLandlord}
        isTenant={isTenant}
        settlementStatus={settlementStatus}
        depositAmount={depositAmount}
        showDisputeForm={showDisputeForm}
        onToggleDispute={() => setShowDisputeForm((prev) => !prev)}
        onCancelDispute={() => setShowDisputeForm(false)}
        onUpdated={onUpdated}
        onError={setError}
        formatCurrency={formatCurrency}
      />
    </section>
  );
}
