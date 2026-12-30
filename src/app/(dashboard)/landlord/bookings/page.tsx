'use client';

import { useState } from 'react';
import { Calendar, Loader2 } from 'lucide-react';
import { useMyBookings, useRespondBooking } from '@/hooks/queries/use-bookings';
import { getApiErrorMessage } from '@/lib/api-error';
import { BookingRequestCard } from '@/components/features/bookings/BookingRequestCard';

export default function LandlordBookingsPage() {
  const { data, isLoading, error, refetch } = useMyBookings();
  const respondBooking = useRespondBooking();
  const bookings = data?.data ?? [];

  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmRejectId, setConfirmRejectId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleAction = async (id: string, action: 'accept' | 'reject') => {
    try {
      setActionError(null);
      setProcessingId(id);
      await respondBooking.mutateAsync({ id, action });
      setConfirmRejectId(null);
    } catch (err) {
      setActionError(getApiErrorMessage(err) || `Failed to ${action} booking`);
    } finally {
      setProcessingId(null);
    }
  };

  if (isLoading)
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  if (error)
    return (
      <div className="rounded-xl border border-error-200 bg-error-50 p-6 text-center text-error-700">
        <p className="font-semibold">{getApiErrorMessage(error)}</p>
        <button
          onClick={() => void refetch()}
          className="mt-4 rounded-lg bg-error-100 px-4 py-2 text-sm font-medium hover:bg-error-200"
        >
          Try Again
        </button>
      </div>
    );

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-8 px-4">
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">
          Booking Requests
        </h1>
        <p className="text-secondary-500 text-sm mt-1">
          Manage booking requests from potential tenants
        </p>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700"
        >
          {actionError}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-secondary-100 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary-50">
            <Calendar className="h-6 w-6 text-secondary-400" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-secondary-900">
            No bookings found
          </h3>
        </div>
      ) : (
        <div className="grid gap-6">
          {bookings.map((booking) => (
            <BookingRequestCard
              key={booking.id}
              booking={booking}
              processingId={processingId}
              confirmRejectId={confirmRejectId}
              onAction={handleAction}
              onConfirmRejectChange={setConfirmRejectId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
