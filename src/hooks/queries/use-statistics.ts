import '@/lib/api-config';
import { useQuery } from '@tanstack/react-query';
import { getStatistics } from '@/lib/api/sdk.gen';
import { queryKeys } from '@/lib/query-keys';

export interface OverviewStatsData {
  properties: Array<{
    available: boolean;
    price: number;
    name?: string;
    address?: string;
  }>;
  bookings: Array<{
    status: string;
    startDate: string;
    endDate: string;
    createdAt: string;
    property?: { name: string; price: number };
    tenant?: { name: string };
    landlord?: { name: string };
  }>;
  contracts: Array<{
    status: string;
    signedByTenant: boolean;
    createdAt: string;
    property?: { name: string };
  }>;
}

export function useOverviewStatistics(enabled = true) {
  return useQuery({
    queryKey: queryKeys.statistics.overview(),
    queryFn: async () => {
      const { data } = await getStatistics();
      return data.data as unknown as OverviewStatsData;
    },
    enabled,
  });
}
