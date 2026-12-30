'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, Calendar, Loader2 } from 'lucide-react';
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
      <output
        aria-live="polite"
        className="flex h-[50vh] flex-col items-center justify-center gap-3"
      >
        <Loader2
          className="h-8 w-8 animate-spin text-primary-500 motion-reduce:animate-none"
          aria-hidden="true"
        />
        <span className="text-sm text-secondary-600">
          Memuat daftar permintaan Booking...
        </span>
      </output>
    );
  if (error)
    return (
      <div
        role="alert"
        className="rounded-xl border border-error-200 bg-error-50 p-6 text-center text-error-700"
      >
        <AlertCircle className="mx-auto mb-2 h-6 w-6" aria-hidden="true" />
        <p className="font-semibold">{getApiErrorMessage(error)}</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-error-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-error-800"
        >
          Coba Lagi
        </button>
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">
          Booking Requests
        </h1>
        <p className="mt-1 text-sm text-secondary-600">
          Tinjau dan setujui permintaan Booking dari calon Tenant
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
        <div className="rounded-2xl border border-secondary-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary-100">
            <Calendar
              className="h-6 w-6 text-secondary-600"
              aria-hidden="true"
            />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-secondary-900">
            Belum ada permintaan Booking
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-secondary-600">
            Permintaan dari calon Tenant akan muncul di sini setelah Property
            Anda berstatus tersedia.
          </p>
          <Link
            href="/landlord/properties"
            className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
          >
            Kelola Properti
          </Link>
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
