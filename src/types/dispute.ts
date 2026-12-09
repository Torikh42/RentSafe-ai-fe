export type DisputeStatus =
  | 'open'
  | 'mediating'
  | 'verdict_given'
  | 'accepted'
  | 'escalated'
  | 'closed';

export interface Dispute {
  id: string;
  contractId: string;
  escrowId: string;
  inspectionId: string | null;
  initiatedBy: string;
  reason: string;
  status: DisputeStatus;
  mediationRound: number;
  acceptedByTenant: boolean;
  acceptedByLandlord: boolean;
  escalatedAt: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DisputeMessage {
  id: string;
  disputeId: string;
  userId: string;
  round: number;
  message: string;
  createdAt: string;
}

export interface DisputeEvidence {
  id: string;
  disputeId: string;
  submittedBy: string;
  round: number;
  evidenceType: 'photo' | 'document';
  url: string;
  description: string | null;
  createdAt: string;
}

export interface DisputeVerdict {
  id: string;
  disputeId: string;
  round: number;
  issuedBy: 'ai' | 'admin';
  issuedByUserId: string | null;
  deductionAmount: number;
  refundAmount: number;
  reasoning: string;
  confidenceScore: number;
  createdAt: string;
}

export interface DisputeDetail extends Dispute {
  contract: {
    id: string;
    propertyId: string;
    tenantId: string;
    landlordId: string;
    depositAmount: number;
    monthlyRent: number;
    status: string;
  };
  escrow: {
    id: string;
    status: string;
    settlementStatus: string;
    settledDeductionAmount: number | null;
    settledRefundAmount: number | null;
  };
  messages: DisputeMessage[];
  evidence: DisputeEvidence[];
  verdicts: DisputeVerdict[];
}
