import { ApiError, ApiTransportError, parseApiErrorBody } from '@/lib/errors';
import type { InspectionResponse } from '@/types/inspection';
import type { Property } from '@/types/property';
import type { PaymentWithEscrow } from '@/types/payment';
import type {
  EscrowDetail,
  SettlementActionResult,
  SettlementProposalResult,
} from '@/types/escrow';
import type {
  Dispute,
  DisputeDetail,
  DisputeEvidence,
  DisputeMessage,
  DisputeStatus,
  DisputeVerdict,
} from '@/types/dispute';
import type {
  BookingResponse,
  BookingsListResponse,
  CreateBookingInput,
} from '@/types/booking';
import type {
  ContractResponse,
  ContractsListResponse,
  FairnessResponse,
} from '@/types/contract';

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'http://localhost:8787';

function combineRequestSignal(callerSignal?: AbortSignal | null): AbortSignal {
  const timeoutSignal = AbortSignal.timeout(30_000);
  if (callerSignal && typeof AbortSignal.any === 'function') {
    return AbortSignal.any([callerSignal, timeoutSignal]);
  }
  return callerSignal ?? timeoutSignal;
}

export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_URL}${endpoint}`;

  // Create a copy of headers
  const headers = new Headers(options.headers);

  // Don't set Content-Type automatically if body is FormData
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const signal = combineRequestSignal(options.signal);
  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      signal,
      credentials: 'include',
    });
  } catch (cause: unknown) {
    if (
      cause instanceof Error &&
      (cause.name === 'AbortError' || cause.name === 'TimeoutError') &&
      options.signal?.aborted
    ) {
      throw cause;
    }
    throw new ApiTransportError();
  }

  if (!response.ok) {
    let parsed = null;
    try {
      const rawError: unknown = await response.json();
      parsed = parseApiErrorBody(rawError);
    } catch {
      // Non-JSON error body falls back to status text / generic message
    }
    const message = parsed?.error || parsed?.message || 'An error occurred';
    const requestId =
      response.headers.get('x-request-id') ?? parsed?.requestId ?? undefined;
    throw new ApiError(message, {
      status: response.status,
      code: parsed?.code,
      requestId,
      body: parsed,
    });
  }

  return response.json();
}

export interface PropertyListResponse {
  message: string;
  data: Property[];
  pagination: {
    nextCursor: string | null;
    hasNext: boolean;
  };
}

export interface PropertyDetailResponse {
  message: string;
  data: Property & {
    landlord?: {
      id: string;
      name: string;
      image?: string | null;
    } | null;
  };
}

// API methods
export const api = {
  properties: {
    list: (cursor?: string, limit: number = 12) => {
      const params = new URLSearchParams();
      if (cursor) params.append('cursor', cursor);
      params.append('limit', String(limit));
      return fetchApi<PropertyListResponse>(
        `/api/properties?${params.toString()}`
      );
    },
    getDetail: (id: string) =>
      fetchApi<PropertyDetailResponse>(`/api/properties/${id}`),
    search: (
      query: string,
      filters?: { minPrice?: number; maxPrice?: number; available?: boolean },
      cursor?: string,
      limit: number = 12
    ) => {
      const params = new URLSearchParams();
      if (query) params.append('q', query);
      if (filters?.minPrice)
        params.append('minPrice', String(filters.minPrice));
      if (filters?.maxPrice)
        params.append('maxPrice', String(filters.maxPrice));
      if (filters?.available !== undefined)
        params.append('available', String(filters.available));
      if (cursor) params.append('cursor', cursor);
      params.append('limit', String(limit));
      return fetchApi<PropertyListResponse>(
        `/api/properties/search?${params.toString()}`
      );
    },
  },
  inspections: {
    analyze: (formData: FormData) =>
      fetchApi<InspectionResponse>('/api/inspections/analyze', {
        method: 'POST',
        body: formData,
      }),
    getByProperty: (propertyId: string) =>
      fetchApi<InspectionResponse[]>(`/api/inspections/property/${propertyId}`),
    compare: (inspectionId: string) =>
      fetchApi<InspectionResponse>(`/api/inspections/${inspectionId}/compare`, {
        method: 'POST',
      }),
  },
  bookings: {
    create: (data: CreateBookingInput) =>
      fetchApi<BookingResponse>('/api/bookings', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    listMy: () => fetchApi<BookingsListResponse>('/api/bookings/my'),
    accept: (id: string) =>
      fetchApi<BookingResponse>(`/api/bookings/${id}/accept`, {
        method: 'POST',
      }),
    reject: (id: string) =>
      fetchApi<BookingResponse>(`/api/bookings/${id}/reject`, {
        method: 'POST',
      }),
    cancel: (id: string) =>
      fetchApi<BookingResponse>(`/api/bookings/${id}/cancel`, {
        method: 'POST',
      }),
  },
  contracts: {
    listMy: () => fetchApi<ContractsListResponse>('/api/contracts/my'),
    generate: (bookingId: string) =>
      fetchApi<ContractResponse>('/api/contracts/generate', {
        method: 'POST',
        body: JSON.stringify({ bookingId }),
      }),
    getDetail: (id: string) =>
      fetchApi<ContractResponse>(`/api/contracts/${id}`),
    sign: (id: string) =>
      fetchApi<ContractResponse>(`/api/contracts/${id}/sign`, {
        method: 'POST',
      }),
    getFairness: (id: string) =>
      fetchApi<FairnessResponse>(`/api/contracts/${id}/fairness`),
  },
  escrows: {
    pay: (contractId: string) =>
      fetchApi<{
        paymentUrl: string;
        token: string;
      }>(`/api/escrows/${contractId}/pay`, {
        method: 'POST',
      }),
    getDetail: (escrowId: string) =>
      fetchApi<EscrowDetail>(`/api/escrows/${escrowId}`),
    proposeSettlement: (
      escrowId: string,
      data: {
        deductionAmount: number;
        reason: string;
        inspectionId?: string;
      }
    ) =>
      fetchApi<SettlementProposalResult>(
        `/api/escrows/${escrowId}/propose-settlement`,
        {
          method: 'POST',
          body: JSON.stringify(data),
        }
      ),
    acceptSettlement: (escrowId: string) =>
      fetchApi<SettlementActionResult>(
        `/api/escrows/${escrowId}/accept-settlement`,
        {
          method: 'POST',
        }
      ),
  },
  disputes: {
    open: (data: {
      contractId: string;
      reason: string;
      inspectionId?: string;
    }) =>
      fetchApi<{ message: string; data: Dispute }>('/api/disputes', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    listMy: (status?: DisputeStatus) => {
      const qs = status ? `?status=${encodeURIComponent(status)}` : '';
      return fetchApi<{ message: string; data: Dispute[] }>(
        `/api/disputes/my${qs}`
      );
    },
    getDetail: (id: string) =>
      fetchApi<{ message: string; data: DisputeDetail }>(`/api/disputes/${id}`),
    postMessage: (id: string, message: string) =>
      fetchApi<{ message: string; data: DisputeMessage }>(
        `/api/disputes/${id}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({ message }),
        }
      ),
    uploadEvidence: (id: string, formData: FormData) =>
      fetchApi<{ message: string; data: DisputeEvidence }>(
        `/api/disputes/${id}/evidence`,
        {
          method: 'POST',
          body: formData,
        }
      ),
    mediate: (id: string) =>
      fetchApi<{ message: string; data: DisputeVerdict }>(
        `/api/disputes/${id}/mediate`,
        { method: 'POST' }
      ),
    accept: (id: string) =>
      fetchApi<{ message: string; data: Dispute }>(
        `/api/disputes/${id}/accept`,
        { method: 'POST' }
      ),
    reject: (id: string) =>
      fetchApi<{ message: string; data: Dispute }>(
        `/api/disputes/${id}/reject`,
        { method: 'POST' }
      ),
    adminResolve: (
      id: string,
      data: { deductionAmount: number; reasoning: string }
    ) =>
      fetchApi<{ message: string; data: Dispute }>(
        `/api/disputes/${id}/admin-resolve`,
        {
          method: 'POST',
          body: JSON.stringify(data),
        }
      ),
  },
  payments: {
    listMy: () => fetchApi<PaymentWithEscrow[]>('/api/payments/my'),
  },
  statistics: {
    get: () => fetchApi<{ message: string; data: unknown }>('/api/statistics'),
  },
};
