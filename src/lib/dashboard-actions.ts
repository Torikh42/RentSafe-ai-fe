import type { UserRole } from '@/lib/auth/access-guard';
import type { OverviewStatsData } from '@/hooks/queries/use-statistics';
import {
  formatBookingPeriod,
  parseIsoTimestampOrZero,
} from '@/lib/dashboard-format';

export interface DashboardActionItem {
  id: string;
  category: 'booking' | 'contract';
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  priority: number;
  createdAt: number;
}

const contractHref = (id?: string) => (id ? `/contracts/${id}` : '/contracts');

function createActionItem(
  item: Omit<DashboardActionItem, 'createdAt'>,
  createdAtIso: string
): DashboardActionItem {
  return { ...item, createdAt: parseIsoTimestampOrZero(createdAtIso) };
}

function collectLandlordActions(
  stats: OverviewStatsData
): DashboardActionItem[] {
  const items: DashboardActionItem[] = [];

  stats.bookings.forEach((b, idx) => {
    if (b.status !== 'pending') return;
    items.push(
      createActionItem(
        {
          id: `action-booking-${b.id ?? idx}`,
          category: 'booking',
          title: `Tinjau Booking ${b.property?.name ?? 'Property'}`,
          description: `${b.tenant?.name ?? 'Tenant'} mengajukan sewa ${formatBookingPeriod(b.startDate, b.endDate)}.`,
          href: '/landlord/bookings',
          ctaLabel: 'Tinjau Booking',
          priority: 1,
        },
        b.createdAt
      )
    );
  });

  stats.contracts.forEach((c, idx) => {
    const name = c.property?.name ?? 'Property';
    const href = contractHref(c.id);
    if (c.status === 'pending_signature' && !c.signedByLandlord) {
      items.push(
        createActionItem(
          {
            id: `action-sign-${c.id ?? idx}`,
            category: 'contract',
            title: `Tanda tangani Contract ${name}`,
            description:
              'Contract menunggu tanda tangan Anda untuk melanjutkan.',
            href,
            ctaLabel: 'Tanda Tangani',
            priority: 2,
          },
          c.createdAt
        )
      );
    } else if (c.status === 'pending_payment') {
      items.push(
        createActionItem(
          {
            id: `action-payment-${c.id ?? idx}`,
            category: 'contract',
            title: `Menunggu pembayaran ${name}`,
            description: 'Contract sudah ditandatangani dan menunggu Escrow.',
            href,
            ctaLabel: 'Lihat Contract',
            priority: 3,
          },
          c.createdAt
        )
      );
    }
  });

  return items;
}

function collectTenantActions(stats: OverviewStatsData): DashboardActionItem[] {
  const items: DashboardActionItem[] = [];

  stats.contracts.forEach((c, idx) => {
    const name = c.property?.name ?? 'Property';
    if (c.status === 'pending_signature' && !c.signedByTenant) {
      items.push(
        createActionItem(
          {
            id: `action-sign-${c.id ?? idx}`,
            category: 'contract',
            title: `Tanda tangani Contract ${name}`,
            description: 'Periksa isi Contract lalu berikan tanda tangan Anda.',
            href: contractHref(c.id),
            ctaLabel: 'Tanda Tangani',
            priority: 1,
          },
          c.createdAt
        )
      );
    } else if (c.status === 'pending_payment') {
      items.push(
        createActionItem(
          {
            id: `action-pay-${c.id ?? idx}`,
            category: 'contract',
            title: `Selesaikan pembayaran ${name}`,
            description:
              'Bayar sewa pertama dan Deposit ke Escrow untuk mengaktifkan Contract.',
            href: c.id ? `/contracts/${c.id}/pay` : '/contracts',
            ctaLabel: 'Bayar Escrow',
            priority: 2,
          },
          c.createdAt
        )
      );
    }
  });

  stats.bookings.forEach((b, idx) => {
    if (b.status !== 'pending') return;
    items.push(
      createActionItem(
        {
          id: `action-booking-${b.id ?? idx}`,
          category: 'booking',
          title: `Pengajuan ${b.property?.name ?? 'Property'} menunggu`,
          description: `Diajukan untuk ${formatBookingPeriod(b.startDate, b.endDate)}, menunggu respons Landlord.`,
          href: '/properties',
          ctaLabel: 'Lihat Property',
          priority: 3,
        },
        b.createdAt
      )
    );
  });

  return items;
}

export function buildDashboardActionQueue(
  role: UserRole,
  stats: OverviewStatsData
): DashboardActionItem[] {
  const items =
    role === 'landlord'
      ? collectLandlordActions(stats)
      : collectTenantActions(stats);

  return items.sort(
    (a, b) => a.priority - b.priority || b.createdAt - a.createdAt
  );
}
