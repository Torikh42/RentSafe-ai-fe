import '@/lib/api-config';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  acceptEscrowSettlement,
  getEscrowDetail,
  initiateEscrowPayment,
  listMyPayments,
  proposeEscrowSettlement,
} from '@/lib/api/sdk.gen';
import { queryKeys } from '@/lib/query-keys';

export function useMyPayments(enabled = true) {
  return useQuery({
    queryKey: queryKeys.payments.mine(),
    queryFn: async () => {
      const { data } = await listMyPayments();
      return data;
    },
    enabled,
  });
}

export function useEscrowDetail(escrowId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.escrows.detail(escrowId),
    queryFn: async () => {
      const { data } = await getEscrowDetail({ path: { escrowId } });
      return data;
    },
    enabled: enabled && Boolean(escrowId),
  });
}

export function useInitiateEscrowPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (contractId: string) => {
      const { data } = await initiateEscrowPayment({ path: { contractId } });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.escrows.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.payments.all });
    },
  });
}

export function useProposeSettlement(escrowId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      deductionAmount: number;
      reason: string;
      inspectionId?: string;
    }) => {
      const { data } = await proposeEscrowSettlement({
        path: { escrowId },
        body,
      });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.escrows.detail(escrowId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.escrows.mine(),
      });
    },
  });
}

export function useAcceptSettlement(escrowId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await acceptEscrowSettlement({ path: { escrowId } });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.escrows.detail(escrowId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.escrows.mine(),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.contracts.all });
    },
  });
}
