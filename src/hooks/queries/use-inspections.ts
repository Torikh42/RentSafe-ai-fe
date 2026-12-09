import '@/lib/api-config';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  analyzeInspection,
  compareInspections,
  getPropertyInspections,
} from '@/lib/api/sdk.gen';
import { queryKeys } from '@/lib/query-keys';

export function usePropertyInspectionsQuery(
  propertyId: string | null,
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.inspections.byProperty(propertyId ?? ''),
    queryFn: async () => {
      if (!propertyId) throw new Error('Property ID is required');
      const { data } = await getPropertyInspections({
        path: { propertyId },
      });
      return data;
    },
    enabled: enabled && Boolean(propertyId),
    staleTime: 5 * 60 * 1000,
  });
}

export function useAnalyzeInspection(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      propertyId: string;
      contractId?: string;
      type: 'pre' | 'post';
      images: File[];
    }) => {
      const { data } = await analyzeInspection({ body: input });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.inspections.byProperty(propertyId),
      });
    },
  });
}

export function useCompareInspection(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (inspectionId: string) => {
      const { data } = await compareInspections({ path: { id: inspectionId } });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.inspections.byProperty(propertyId),
      });
    },
  });
}
