export interface PropertySearchQuery {
  query: string;
  minPrice?: number;
  maxPrice?: number;
  available?: boolean;
  limit?: number;
}

export const queryKeys = {
  properties: {
    all: ['properties'] as const,
    lists: () => [...queryKeys.properties.all, 'list'] as const,
    list: (limit?: number) =>
      [...queryKeys.properties.lists(), { limit }] as const,
    mine: () => [...queryKeys.properties.all, 'mine'] as const,
    searches: () => [...queryKeys.properties.all, 'search'] as const,
    search: (filters: PropertySearchQuery) =>
      [...queryKeys.properties.searches(), filters] as const,
    details: () => [...queryKeys.properties.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.properties.details(), id] as const,
  },
  bookings: {
    all: ['bookings'] as const,
    mine: () => [...queryKeys.bookings.all, 'mine'] as const,
  },
  contracts: {
    all: ['contracts'] as const,
    mine: () => [...queryKeys.contracts.all, 'mine'] as const,
    details: () => [...queryKeys.contracts.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.contracts.details(), id] as const,
    fairness: (id: string) =>
      [...queryKeys.contracts.detail(id), 'fairness'] as const,
  },
  inspections: {
    all: ['inspections'] as const,
    byProperty: (propertyId: string) =>
      [...queryKeys.inspections.all, 'property', propertyId] as const,
  },
  escrows: {
    all: ['escrows'] as const,
    mine: () => [...queryKeys.escrows.all, 'mine'] as const,
    details: () => [...queryKeys.escrows.all, 'detail'] as const,
    detail: (escrowId: string) =>
      [...queryKeys.escrows.details(), escrowId] as const,
  },
  payments: {
    all: ['payments'] as const,
    mine: () => [...queryKeys.payments.all, 'mine'] as const,
  },
  disputes: {
    all: ['disputes'] as const,
    lists: () => [...queryKeys.disputes.all, 'list'] as const,
    list: (status?: string) =>
      [...queryKeys.disputes.lists(), { status }] as const,
    details: () => [...queryKeys.disputes.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.disputes.details(), id] as const,
  },
  statistics: {
    all: ['statistics'] as const,
    overview: () => [...queryKeys.statistics.all, 'overview'] as const,
  },
  users: {
    all: ['users'] as const,
    me: () => [...queryKeys.users.all, 'me'] as const,
  },
} as const;
