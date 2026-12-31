import type { OverviewStatsData } from '@/hooks/queries/use-statistics';
import {
  CONTRACT_STATUS_META,
  formatBookingPeriod,
  formatDateTime,
  parseIsoTimestampOrZero,
  type ActivityTone,
} from '@/lib/dashboard-format';

export interface DashboardActivityItem {
  id: string;
  title: string;
  detail: string;
  formattedTime: string;
  tone: ActivityTone;
  timestamp: number;
}

const MAX_ACTIVITY_ITEMS = 5;

const BOOKING_ACTIVITY_META: Record<
  string,
  { title: string; tone: ActivityTone }
> = {
  pending: { title: 'Pengajuan Booking baru', tone: 'warning' },
  approved: { title: 'Booking disetujui', tone: 'success' },
  rejected: { title: 'Booking ditolak', tone: 'neutral' },
  cancelled: { title: 'Booking dibatalkan', tone: 'neutral' },
  completed: { title: 'Booking selesai', tone: 'success' },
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
    const period = formatBookingPeriod(b.startDate, b.endDate);

    return {
      id: `booking-${b.id ?? idx}`,
      title: meta.title,
      detail: actor
        ? `${propertyName} · ${actor} (${period})`
        : `${propertyName} (${period})`,
      formattedTime: formatDateTime(b.createdAt),
      tone: meta.tone,
      timestamp: parseIsoTimestampOrZero(b.createdAt),
    };
  });

  const contractItems: DashboardActivityItem[] = stats.contracts.map(
    (c, idx) => {
      const meta = CONTRACT_STATUS_META[c.status];
      return {
        id: `contract-${c.id ?? idx}`,
        title: meta?.activityTitle ?? 'Draf Contract dibuat',
        detail: `${c.property?.name ?? 'Property'} · Status: ${meta?.label ?? c.status.replace(/_/g, ' ')}`,
        formattedTime: formatDateTime(c.createdAt),
        tone: meta?.tone ?? 'neutral',
        timestamp: parseIsoTimestampOrZero(c.createdAt),
      };
    }
  );

  return [...bookingItems, ...contractItems]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, MAX_ACTIVITY_ITEMS);
}
