export type EscrowStatus =
  | 'pending'
  | 'held'
  | 'disbursing'
  | 'released'
  | 'refunded'
  | 'failed';

export type SettlementStatus = 'none' | 'proposed' | 'disputed' | 'settled';

export interface Escrow {
  id: string;
  contractId: string;
  amount: number;
  fee: number;
  status: EscrowStatus;
  settlementStatus?: SettlementStatus;
  proposedDeductionAmount?: number | null;
  proposedRefundAmount?: number | null;
  proposedReason?: string | null;
  proposedInspectionId?: string | null;
  proposedAt?: string | null;
  settledDeductionAmount?: number | null;
  settledRefundAmount?: number | null;
  midtransOrderId: string | null;
  paymentUrl: string | null;
  snapToken: string | null;
  createdAt: string;
  updatedAt: string;
  paidAt?: string | null;
  releasedAt: string | null;
}

export interface EscrowDetail extends Escrow {
  contract: {
    propertyId: string;
    tenantId: string;
    landlordId: string;
    depositAmount: number;
    monthlyRent: number;
    status: string;
  };
}

export interface SettlementProposalResult {
  message: string;
  data: {
    escrowId: string;
    settlementStatus: 'proposed';
    proposedDeductionAmount: number;
    proposedRefundAmount: number;
    proposedReason: string;
    proposedInspectionId: string | null;
    proposedAt: string;
  };
}

export interface SettlementActionResult {
  message: string;
  data: {
    escrowId: string;
    contractId: string;
    status: 'released' | 'refunded';
    settlementStatus: 'settled';
    settledDeductionAmount: number;
    settledRefundAmount: number;
    releasedAt: string;
  };
}
