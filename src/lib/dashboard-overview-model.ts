import type { UserRole } from '@/lib/auth/access-guard';
import type { OverviewStatsData } from '@/hooks/queries/use-statistics';
import { formatRupiah } from '@/lib/dashboard-format';

export { getUserInitials } from '@/lib/dashboard-format';
export {
  buildDashboardActionQueue,
  type DashboardActionItem,
} from '@/lib/dashboard-actions';
export {
  buildDashboardActivities,
  type DashboardActivityItem,
} from '@/lib/dashboard-activities';

export interface DashboardMetricItem {
  id: string;
  label: string;
  value: string;
  caption: string;
  emphasize?: boolean;
}

export function buildDashboardMetrics(
  role: UserRole,
  stats: OverviewStatsData
): DashboardMetricItem[] {
  const properties = stats.properties ?? [];
  if (role === 'landlord') {
    const occupied = properties.filter((p) => !p.available);
    const pending = stats.bookings.filter((b) => b.status === 'pending').length;
    const estRent = occupied.reduce((sum, p) => sum + p.price, 0);
    return [
      {
        id: 'total-properties',
        label: 'Total Property',
        value: String(properties.length),
        caption: 'Unit terdaftar',
      },
      {
        id: 'occupied-properties',
        label: 'Unit Terisi',
        value: String(occupied.length),
        caption: `dari ${properties.length} unit`,
      },
      {
        id: 'pending-bookings',
        label: 'Menunggu Persetujuan',
        value: String(pending),
        caption: 'Booking perlu ditinjau',
        emphasize: pending > 0,
      },
      {
        id: 'estimated-monthly-rent',
        label: 'Estimasi Sewa/Bulan',
        value: formatRupiah(estRent),
        caption: 'Dari unit berstatus terisi',
      },
    ];
  }

  const approved = stats.bookings.filter((b) => b.status === 'approved');
  const pending = stats.bookings.filter((b) => b.status === 'pending').length;
  const toSign = stats.contracts.filter(
    (c) => c.status === 'pending_signature' && !c.signedByTenant
  ).length;
  const outlay = approved.reduce((sum, b) => sum + (b.property?.price ?? 0), 0);

  return [
    {
      id: 'active-rentals',
      label: 'Sewa Aktif',
      value: String(approved.length),
      caption: 'Property disewa',
    },
    {
      id: 'pending-applications',
      label: 'Pengajuan Menunggu',
      value: String(pending),
      caption: 'Menunggu respons Landlord',
      emphasize: pending > 0,
    },
    {
      id: 'pending-signatures',
      label: 'Perlu Tanda Tangan',
      value: String(toSign),
      caption: 'Contract menunggu tanda tangan',
      emphasize: toSign > 0,
    },
    {
      id: 'monthly-outlay',
      label: 'Estimasi Sewa/Bulan',
      value: formatRupiah(outlay),
      caption: 'Dari Booking disetujui',
    },
  ];
}
