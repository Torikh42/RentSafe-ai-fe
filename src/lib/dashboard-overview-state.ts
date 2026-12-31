import type { OverviewStatsData } from '@/hooks/queries/use-statistics';
import { getApiErrorMessage } from '@/lib/api-error';

export type DashboardOverviewViewState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | {
      status: 'empty';
      title: string;
      description: string;
      actionLabel: string;
      actionHref: string;
    }
  | { status: 'ready'; stats: OverviewStatsData };

interface DeriveDashboardOverviewInput {
  userRole: string;
  isSessionPending: boolean;
  isStatsLoading: boolean;
  isStatsError: boolean;
  error?: unknown;
  stats: OverviewStatsData | undefined;
}

export function deriveDashboardOverviewState({
  userRole,
  isSessionPending,
  isStatsLoading,
  isStatsError,
  error,
  stats,
}: DeriveDashboardOverviewInput): DashboardOverviewViewState {
  if (isSessionPending || (isStatsLoading && !stats)) {
    return { status: 'loading' };
  }

  if (isStatsError || !stats) {
    return {
      status: 'error',
      message: error
        ? getApiErrorMessage(error)
        : 'Data ringkasan portofolio gagal dimuat. Silakan coba lagi.',
    };
  }

  const properties = stats.properties ?? [];
  const hasData =
    properties.length > 0 ||
    stats.bookings.length > 0 ||
    stats.contracts.length > 0;

  if (!hasData) {
    if (userRole === 'landlord') {
      return {
        status: 'empty',
        title: 'Belum Ada Aktivitas Portofolio',
        description:
          'Tambahkan Property pertama Anda agar mulai menerima Booking, Contract, dan dokumentasi Inspection.',
        actionLabel: 'Tambah Properti Pertama',
        actionHref: '/landlord/properties?add=true',
      };
    }

    return {
      status: 'empty',
      title: 'Belum Ada Sewa Aktif',
      description:
        'Jelajahi Property yang tersedia untuk mengajukan Booking dan membuat Contract dengan perlindungan Escrow.',
      actionLabel: 'Cari Properti',
      actionHref: '/properties',
    };
  }

  return { status: 'ready', stats };
}
