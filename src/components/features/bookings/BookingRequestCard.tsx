import {
  Calendar,
  CheckCircle2,
  Clock,
  Home,
  Loader2,
  User,
  XCircle,
} from 'lucide-react';
import type { Booking } from '@/types/booking';

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

interface BookingRequestCardProps {
  booking: Booking;
  processingId: string | null;
  confirmRejectId: string | null;
  onAction: (id: string, action: 'accept' | 'reject') => void;
  onConfirmRejectChange: (id: string | null) => void;
}

function getStatusBadgeClasses(status: Booking['status']): string {
  if (status === 'pending') return 'bg-warning-50 text-warning-700';
  if (status === 'approved') return 'bg-success-50 text-success-700';
  return 'bg-error-50 text-error-700';
}

export function BookingRequestCard({
  booking,
  processingId,
  confirmRejectId,
  onAction,
  onConfirmRejectChange,
}: BookingRequestCardProps) {
  const isProcessing = processingId === booking.id;
  const isConfirmingReject = confirmRejectId === booking.id;

  return (
    <div className="rounded-2xl border border-secondary-100 bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-6 md:flex-row">
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusBadgeClasses(booking.status)}`}
            >
              {booking.status === 'pending' ? (
                <Clock className="h-3.5 w-3.5" />
              ) : booking.status === 'approved' ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <XCircle className="h-3.5 w-3.5" />
              )}
              <span className="capitalize">{booking.status}</span>
            </span>
            <span className="text-xs text-secondary-500">
              Requested {formatDate(booking.createdAt)}
            </span>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-secondary-900">
              <Home className="h-5 w-5 text-secondary-400" />
              {booking.property?.name || 'Unknown Property'}
            </h3>
            <p className="mt-1 pl-7 text-sm text-secondary-500">
              {booking.property?.address}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-secondary-100 pt-4 md:grid-cols-2">
            <div>
              <p className="mb-1 text-xs font-semibold text-secondary-500 uppercase">
                Tenant Details
              </p>
              <div className="flex items-center gap-2 text-sm text-secondary-900">
                <User className="h-4 w-4 text-secondary-400" />
                <span className="font-medium">{booking.tenant?.name}</span>
              </div>
              <p className="mt-0.5 pl-6 text-sm text-secondary-500">
                {booking.tenant?.email}
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold text-secondary-500 uppercase">
                Rental Period
              </p>
              <div className="flex items-center gap-2 text-sm font-medium text-secondary-900">
                <Calendar className="h-4 w-4 text-secondary-400" />
                {formatDate(booking.startDate)} - {formatDate(booking.endDate)}
              </div>
            </div>
          </div>
        </div>

        {booking.status === 'pending' && (
          <div className="flex min-w-[140px] justify-center gap-3 border-t border-secondary-100 pt-4 md:flex-col md:border-t-0 md:border-l md:pt-0 md:pl-6">
            <button
              onClick={() => onAction(booking.id, 'accept')}
              disabled={isProcessing}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-600 disabled:opacity-50"
            >
              {isProcessing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}{' '}
              Accept
            </button>
            {isConfirmingReject ? (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => onAction(booking.id, 'reject')}
                  disabled={isProcessing}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-error-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-error-700 disabled:opacity-50"
                >
                  {isProcessing ? 'Rejecting...' : 'Confirm Reject'}
                </button>
                <button
                  type="button"
                  onClick={() => onConfirmRejectChange(null)}
                  disabled={isProcessing}
                  className="inline-flex items-center justify-center rounded-xl border border-secondary-200 bg-white px-4 py-2 text-xs font-semibold text-secondary-700 hover:bg-secondary-50"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onConfirmRejectChange(booking.id)}
                disabled={isProcessing}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-error-200 bg-white px-4 py-2.5 text-sm font-semibold text-error-700 transition-all hover:bg-error-50 disabled:opacity-50"
              >
                <XCircle className="h-4 w-4" /> Reject
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
