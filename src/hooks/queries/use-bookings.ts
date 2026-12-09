import '@/lib/api-config';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  acceptBooking,
  cancelBooking,
  createBooking,
  listMyBookings,
  rejectBooking,
} from '@/lib/api/sdk.gen';
import { queryKeys } from '@/lib/query-keys';
import type { Booking } from '@/types/booking';

export function useMyBookings(enabled = true) {
  return useQuery({
    queryKey: queryKeys.bookings.mine(),
    queryFn: async () => {
      const { data } = await listMyBookings({ responseValidator: undefined });
      return data as unknown as { message: string; data: Booking[] };
    },
    enabled,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      propertyId: string;
      startDate: string;
      endDate: string;
    }) => {
      const { data } = await createBooking({ body });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.statistics.all,
      });
    },
  });
}

export function useRespondBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      action,
    }: {
      id: string;
      action: 'accept' | 'reject' | 'cancel';
    }) => {
      if (action === 'accept') {
        return (await acceptBooking({ path: { id } })).data;
      }
      if (action === 'reject') {
        return (await rejectBooking({ path: { id } })).data;
      }
      return (await cancelBooking({ path: { id } })).data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.contracts.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.statistics.all,
      });
    },
  });
}
