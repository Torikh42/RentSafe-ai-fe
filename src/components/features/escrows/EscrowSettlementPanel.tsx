'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { EscrowDetail } from '@/types/escrow';
import { ProposedSettlementView } from './ProposedSettlementView';
import { SettlementDisputeForm } from './SettlementDisputeForm';
import { SettlementProposalForm } from './SettlementProposalForm';

interface EscrowSettlementPanelProps {
  escrow: EscrowDetail;
  currentUserId: string;
  onUpdated: () => Promise<void> | void;
  formatCurrency: (amount: number) => string;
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
    const finalRefund =
      escrow.settledRefundAmount ?? depositAmount - finalDeduction;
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

  if (settlementStatus === 'disputed') {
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

  if (escrow.status !== 'held' || (!isLandlord && !isTenant)) {
    return null;
  }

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

      {settlementStatus === 'none' && isLandlord && (
        <SettlementProposalForm
          escrowId={escrow.id}
          propertyId={escrow.contract.propertyId}
          depositAmount={depositAmount}
          formatCurrency={formatCurrency}
          onSuccess={onUpdated}
          onError={setError}
        />
      )}

      {settlementStatus === 'proposed' && (
        <ProposedSettlementView
          escrow={escrow}
          isLandlord={isLandlord}
          isTenant={isTenant}
          depositAmount={depositAmount}
          formatCurrency={formatCurrency}
          onUpdated={onUpdated}
          onToggleDispute={() => setShowDisputeForm((prev) => !prev)}
          onError={setError}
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
            onClick={() => setShowDisputeForm((prev) => !prev)}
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
          onCancel={() => setShowDisputeForm(false)}
          onError={setError}
        />
      )}
    </section>
  );
}
