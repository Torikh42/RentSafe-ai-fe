import '@/lib/api-config';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  acceptDisputeVerdict,
  adminResolveDispute,
  getDisputeDetail,
  listMyDisputes,
  mediateDispute,
  openDispute,
  postDisputeMessage,
  rejectDisputeVerdict,
  uploadDisputeEvidence,
} from '@/lib/api/sdk.gen';
import type { DisputeStatus } from '@/types/dispute';
import { queryKeys } from '@/lib/query-keys';

export function useMyDisputes(status?: DisputeStatus, enabled = true) {
  return useQuery({
    queryKey: queryKeys.disputes.list(status),
    queryFn: async () => {
      const { data } = await listMyDisputes({
        query: status ? { status } : undefined,
      });
      return data.data;
    },
    enabled,
  });
}

export function useDisputeDetail(id: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.disputes.detail(id),
    queryFn: async () => {
      const { data } = await getDisputeDetail({ path: { id } });
      return data.data;
    },
    enabled: enabled && Boolean(id),
  });
}

export function useOpenDispute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      contractId: string;
      reason: string;
      inspectionId?: string;
    }) => {
      const { data } = await openDispute({ body });
      return data.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.disputes.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.escrows.all });
    },
  });
}

export function useDisputeActions(disputeId: string) {
  const queryClient = useQueryClient();
  const invalidate = () => {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.disputes.detail(disputeId),
    });
    void queryClient.invalidateQueries({
      queryKey: queryKeys.disputes.lists(),
    });
  };

  const mediate = useMutation({
    mutationFn: async () =>
      (await mediateDispute({ path: { id: disputeId } })).data,
    onSuccess: invalidate,
  });

  const postMessage = useMutation({
    mutationFn: async (message: string) =>
      (await postDisputeMessage({ path: { id: disputeId }, body: { message } }))
        .data,
    onSuccess: invalidate,
  });

  const uploadEvidence = useMutation({
    mutationFn: async (input: {
      file: File;
      evidenceType: 'photo' | 'document';
      description?: string;
    }) =>
      (
        await uploadDisputeEvidence({
          path: { id: disputeId },
          body: input,
        })
      ).data,
    onSuccess: invalidate,
  });

  const acceptVerdict = useMutation({
    mutationFn: async () =>
      (await acceptDisputeVerdict({ path: { id: disputeId } })).data,
    onSuccess: invalidate,
  });

  const rejectVerdict = useMutation({
    mutationFn: async () =>
      (await rejectDisputeVerdict({ path: { id: disputeId } })).data,
    onSuccess: invalidate,
  });

  const adminResolve = useMutation({
    mutationFn: async (body: { deductionAmount: number; reasoning: string }) =>
      (await adminResolveDispute({ path: { id: disputeId }, body })).data,
    onSuccess: invalidate,
  });

  return {
    mediate,
    postMessage,
    uploadEvidence,
    acceptVerdict,
    rejectVerdict,
    adminResolve,
  };
}
