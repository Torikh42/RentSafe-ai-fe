import type { OverviewStatsData } from '@/hooks/queries/use-statistics';
import {
  formatDateTime,
  formatShortDate,
  safeTimestamp,
  translateContractStatus,
} from '@/lib/dashboard-format';

export interface DashboardActivityItem {
  id: string;
  title: string;
  detail: string;
  formattedTime: string;
  tone: 'success' | 'warning' | 'neutral';
  timestamp: number;
}

const MAX_ACTIVITY_ITEMS = 5;

const BOOKING_ACTIVITY_META: Record<
  string,
  { title: string; tone: DashboardActivityItem['tone'] }
> = {
  pending: { title: 'Pengajuan Booking baru', tone: 'warning' },
  approved: { title: 'Booking disetujui', tone: 'success' },
  rejected: { title: 'Booking ditolak', tone: 'neutral' },
  cancelled: { title: 'Booking dibatalkan', tone: 'neutral' },
  completed: { title: 'Booking selesai', tone: 'success' },
};

const CONTRACT_ACTIVITY_META: Record<
  string,
  { title: string; tone: DashboardActivityItem['tone'] }
> = {
  active: { title: 'Contract aktif', tone: 'success' },
  pending_signature: {
    title: 'Contract menunggu tanda tangan',
    tone: 'warning',
  },
  pending_payment: { title: 'Contract menunggu pembayaran', tone: 'warning' },
  completed: { title: 'Contract selesai', tone: 'success' },
};

export function buildDashboardActivities(
  stats: OverviewStatsData
): DashboardActivityItem[] {
  const bookingItems: DashboardActivityItem[] = stats.bookings.map((b, idx) => {
    const meta = BOOKING_ACTIVITY_META[b.status] ?? {
      title: `Booking ${b.status}`,
      tone: 'neutral' as const,
    };
    const propertyName = b.property?.name ?? 'Property';
    const actor = b.tenant?.name ?? b.landlord?.name;
    const period = `${formatShortDate(b.startDate)} - ${formatShortDate(b.endDate)}`;

    return {
      id: `booking-${b.id ?? idx}`,
      title: meta.title,
      detail: actor
        ? `${propertyName} · ${actor} (${period})`
        : `${propertyName} (${period})`,
      formattedTime: formatDateTime(b.createdAt),
      tone: meta.tone,
      timestamp: safeTimestamp(b.createdAt),
    };
  });

  const contractItems: DashboardActivityItem[] = stats.contracts.map(
    (c, idx) => {
      const meta = CONTRACT_ACTIVITY_META[c.status] ?? {
        title: 'Draf Contract dibuat',
        tone: 'neutral' as const,
      };
      return {
        id: `contract-${c.id ?? idx}`,
        title: meta.title,
        detail: `${c.property?.name ?? 'Property'} · Status: ${translateContractStatus(c.status)}`,
        formattedTime: formatDateTime(c.createdAt),
        tone: meta.tone,
        timestamp: safeTimestamp(c.createdAt),
      };
    }
  );

  return [...bookingItems, ...contractItems]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, MAX_ACTIVITY_ITEMS);
}
