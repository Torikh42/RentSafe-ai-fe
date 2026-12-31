import '@/lib/api-config';
import { useQuery } from '@tanstack/react-query';
import { getStatistics } from '@/lib/api/sdk.gen';
import { queryKeys } from '@/lib/query-keys';

export interface OverviewPropertyItem {
  id?: string;
  available: boolean;
  price: number;
  name?: string;
  address?: string;
}

export interface OverviewBookingItem {
  id?: string;
  status: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  property?: { name: string; price: number };
  tenant?: { name: string };
  landlord?: { name: string };
}

export interface OverviewContractItem {
  id?: string;
  status: string;
  signedByTenant: boolean;
  signedByLandlord?: boolean;
  monthlyRent?: number;
  depositAmount?: number;
  createdAt: string;
  property?: { name: string };
}

export interface OverviewStatsData {
  properties?: OverviewPropertyItem[];
  bookings: OverviewBookingItem[];
  contracts: OverviewContractItem[];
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
