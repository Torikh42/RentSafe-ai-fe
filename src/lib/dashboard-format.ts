const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const shortDateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export type ActivityTone = 'success' | 'warning' | 'neutral';

export const CONTRACT_STATUS_META: Record<
  string,
  { label: string; activityTitle: string; tone: ActivityTone }
> = {
  draft: {
    label: 'draf',
    activityTitle: 'Draf Contract dibuat',
    tone: 'neutral',
  },
  pending_signature: {
    label: 'menunggu tanda tangan',
    activityTitle: 'Contract menunggu tanda tangan',
    tone: 'warning',
  },
  pending_payment: {
    label: 'menunggu pembayaran',
    activityTitle: 'Contract menunggu pembayaran',
    tone: 'warning',
  },
  active: { label: 'aktif', activityTitle: 'Contract aktif', tone: 'success' },
  completed: {
    label: 'selesai',
    activityTitle: 'Contract selesai',
    tone: 'success',
  },
  expired: {
    label: 'kedaluwarsa',
    activityTitle: 'Contract kedaluwarsa',
    tone: 'neutral',
  },
  terminated: {
    label: 'dihentikan',
    activityTitle: 'Contract dihentikan',
    tone: 'neutral',
  },
};

export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export function parseIsoTimestampOrZero(iso: string): number {
  const parsed = new Date(iso).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '-' : dateTimeFormatter.format(date);
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '-' : shortDateFormatter.format(date);
}

export function formatBookingPeriod(start: string, end: string): string {
  return `${formatShortDate(start)} - ${formatShortDate(end)}`;
}

export function getUserInitials(name?: string | null): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}
