import type { UserRole } from '@/lib/auth/access-guard';
import type { OverviewStatsData } from '@/hooks/queries/use-statistics';
import { formatRupiah } from '@/lib/dashboard-format';

export interface DashboardMetricItem {
  id: string;
  label: string;
  value: string;
  caption: string;
  emphasize?: boolean;
  isCurrency?: boolean;
}

export function buildDashboardMetrics(
  role: UserRole,
  stats: OverviewStatsData
): DashboardMetricItem[] {
  const properties = stats.properties ?? [];
  if (role === 'landlord') {
    const occupied = properties.filter((p) => !p.available);
    const pendingBookings = stats.bookings.filter(
      (b) => b.status === 'pending'
    ).length;
    const toSign = stats.contracts.filter(
      (c) => c.status === 'pending_signature' && !c.signedByLandlord
    ).length;
    const estRent = occupied.reduce((sum, p) => sum + p.price, 0);

    return [
      {
        id: 'total-properties',
        label: 'Total Property',
        value: String(properties.length),
        caption: `${occupied.length} berstatus terisi`,
      },
      {
        id: 'pending-bookings',
        label: 'Menunggu Persetujuan',
        value: String(pendingBookings),
        caption: 'Booking perlu ditinjau',
        emphasize: pendingBookings > 0,
      },
      {
        id: 'pending-signatures',
        label: 'Perlu Tanda Tangan',
        value: String(toSign),
        caption: 'Contract menunggu Anda',
        emphasize: toSign > 0,
      },
      {
        id: 'estimated-monthly-rent',
        label: 'Estimasi Sewa/Bulan',
        value: formatRupiah(estRent),
        caption: 'Dari Property berstatus terisi',
        isCurrency: true,
      },
    ];
  }

  const approved = stats.bookings.filter((b) => b.status === 'approved');
  const toSign = stats.contracts.filter(
    (c) => c.status === 'pending_signature' && !c.signedByTenant
  ).length;
  const toPay = stats.contracts.filter(
    (c) => c.status === 'pending_payment'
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
      id: 'pending-signatures',
      label: 'Perlu Tanda Tangan',
      value: String(toSign),
      caption: 'Contract menunggu Anda',
      emphasize: toSign > 0,
    },
    {
      id: 'pending-payments',
      label: 'Menunggu Pembayaran',
      value: String(toPay),
      caption: 'Contract menunggu Escrow',
      emphasize: toPay > 0,
    },
    {
      id: 'monthly-outlay',
      label: 'Estimasi Sewa/Bulan',
      value: formatRupiah(outlay),
      caption: 'Dari Booking disetujui',
      isCurrency: true,
    },
  ];
}
