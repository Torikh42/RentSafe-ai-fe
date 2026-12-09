export type ContractStatus =
  | 'draft'
  | 'pending_signature'
  | 'pending_payment'
  | 'active'
  | 'completed'
  | 'expired'
  | 'terminated';

export interface Contract {
  id: string;
  propertyId: string;
  tenantId: string;
  landlordId: string;
  bookingId: string;
  startDate: string;
  endDate: string;
  depositAmount: number;
  monthlyRent: number;
  contractText?: string | null;
  fairnessScore?: number | null;
  status: ContractStatus;
  signedByTenant: boolean;
  signedByLandlord: boolean;
  signedAt?: string | null;
  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
  property?: { id: string; name: string; address: string };
  tenant?: { id: string; name: string; email: string };
  landlord?: { id: string; name: string; email: string };
}

export interface ContractResponse {
  message: string;
  data: Contract;
}

export interface ContractsListResponse {
  message: string;
  data: Contract[];
}

export interface FairnessResponse {
  message: string;
  data: {
    score: number;
    summary: string;
  };
}
