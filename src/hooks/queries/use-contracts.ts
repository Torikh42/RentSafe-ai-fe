import '@/lib/api-config';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  generateContract,
  getContractDetail,
  getContractFairness,
  listMyContracts,
  signContract,
} from '@/lib/api/sdk.gen';
import { queryKeys } from '@/lib/query-keys';
import type { Contract } from '@/types/contract';

export function useMyContracts(enabled = true) {
  return useQuery({
    queryKey: queryKeys.contracts.mine(),
    queryFn: async () => {
      const { data } = await listMyContracts();
      return data.data as unknown as Contract[];
    },
    enabled,
  });
}

export function useContractDetail(id: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.contracts.detail(id),
    queryFn: async () => {
      const { data } = await getContractDetail({ path: { id } });
      return data.data as unknown as Contract;
    },
    enabled: enabled && Boolean(id),
  });
}

export function useContractFairness(id: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.contracts.fairness(id),
    queryFn: async () => {
      const { data } = await getContractFairness({ path: { id } });
      return data.data;
    },
    enabled: enabled && Boolean(id),
    retry: false,
  });
}

export function useSignContract(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await signContract({ path: { id } });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.contracts.detail(id),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.contracts.mine(),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.statistics.all,
      });
    },
  });
}

export function useGenerateContract(contractId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookingId: string) => {
      const { data } = await generateContract({ body: { bookingId } });
      return data;
    },
    onSuccess: () => {
      if (contractId) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.contracts.detail(contractId),
        });
      }
      void queryClient.invalidateQueries({
        queryKey: queryKeys.contracts.mine(),
      });
    },
  });
}
