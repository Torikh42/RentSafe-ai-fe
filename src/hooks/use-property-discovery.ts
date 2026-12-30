'use client';

import '@/lib/api-config';
import {
  useInfiniteQuery,
  useQuery,
  type InfiniteData,
} from '@tanstack/react-query';
import {
  getPropertyDetail,
  getPropertyInspections,
  listProperties,
  searchProperties,
} from '@/lib/api/sdk.gen';
import type {
  ListPropertiesResponse,
  SearchPropertiesResponse,
} from '@/lib/api/types.gen';
import { hasActiveDiscoveryFilters } from '@/lib/property-discovery-query';
import { queryKeys } from '@/lib/query-keys';
import type { InspectionResponse } from '@/types/inspection';

interface InfiniteQueryHydrationOptions<TPage> {
  enabled?: boolean;
  initialData?: InfiniteData<TPage, string | undefined>;
  initialDataUpdatedAt?: number;
}

export function usePropertiesList(
  limit: number = 12,
  options?: InfiniteQueryHydrationOptions<ListPropertiesResponse>
) {
  return useInfiniteQuery({
    queryKey: queryKeys.properties.list(limit),
    queryFn: async ({ pageParam }) => {
      const { data } = await listProperties({
        query: {
          cursor: pageParam,
          limit,
        },
      });
      return data;
    },
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
    enabled: options?.enabled ?? true,
    initialData: options?.initialData,
    initialDataUpdatedAt: options?.initialDataUpdatedAt,
    staleTime: 5 * 60 * 1000,
  });
}

export function usePropertyDetail(id: string | null) {
  return useQuery({
    queryKey: queryKeys.properties.detail(id ?? ''),
    queryFn: async () => {
      if (!id) throw new Error('No ID');
      const { data } = await getPropertyDetail({ path: { id } });
      return {
        ...data,
        data: {
          ...data.data,
          available: data.data.available ?? true,
        },
      };
    },
    enabled: Boolean(id),
    staleTime: 10 * 60 * 1000,
  });
}

export function usePropertySearch(
  query: string,
  filters?: { minPrice?: number; maxPrice?: number; available?: boolean },
  limit: number = 12,
  options?: InfiniteQueryHydrationOptions<SearchPropertiesResponse>
) {
  const hasFilters = hasActiveDiscoveryFilters({
    query,
    minPrice: filters?.minPrice,
    maxPrice: filters?.maxPrice,
    available: filters?.available,
  });

  return useInfiniteQuery({
    queryKey: queryKeys.properties.search({
      query,
      minPrice: filters?.minPrice,
      maxPrice: filters?.maxPrice,
      available: filters?.available,
      limit,
    }),
    queryFn: async ({ pageParam }) => {
      const { data } = await searchProperties({
        query: {
          q: query || undefined,
          minPrice: filters?.minPrice,
          maxPrice: filters?.maxPrice,
          available:
            filters?.available !== undefined
              ? String(filters.available)
              : undefined,
          cursor: pageParam,
          limit,
        },
      });
      return data;
    },
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
    initialPageParam: undefined as string | undefined,
    enabled: options?.enabled ?? hasFilters,
    initialData: options?.initialData,
    initialDataUpdatedAt: options?.initialDataUpdatedAt,
    staleTime: 5 * 60 * 1000,
  });
}

export function usePropertyInspections(propertyId: string | null) {
  return useQuery({
    queryKey: queryKeys.inspections.byProperty(propertyId ?? ''),
    queryFn: async () => {
      if (!propertyId) throw new Error('No Property ID');
      const { data } = await getPropertyInspections({ path: { propertyId } });
      return data as unknown as InspectionResponse[];
    },
    enabled: Boolean(propertyId),
    staleTime: 5 * 60 * 1000,
  });
}
