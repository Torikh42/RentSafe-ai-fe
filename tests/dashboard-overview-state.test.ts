import { describe, expect, it } from 'bun:test';
import { deriveDashboardOverviewState } from '@/lib/dashboard-overview-state';
import type { OverviewStatsData } from '@/hooks/queries/use-statistics';

const emptyStats: OverviewStatsData = {
  properties: [],
  bookings: [],
  contracts: [],
};

const populatedStats: OverviewStatsData = {
  properties: [{ available: true, price: 2500000, name: 'Kos Melati' }],
  bookings: [],
  contracts: [],
};

describe('deriveDashboardOverviewState', () => {
  it('returns loading when session or statistics fetch is pending without cached data', () => {
    expect(
      deriveDashboardOverviewState({
        userRole: 'landlord',
        isSessionPending: true,
        isStatsLoading: false,
        isStatsError: false,
        stats: undefined,
      })
    ).toEqual({ status: 'loading' });

    expect(
      deriveDashboardOverviewState({
        userRole: 'tenant',
        isSessionPending: false,
        isStatsLoading: true,
        isStatsError: false,
        stats: undefined,
      })
    ).toEqual({ status: 'loading' });
  });

  it('returns explicit error with message instead of silent zeros when statistics fail', () => {
    const result = deriveDashboardOverviewState({
      userRole: 'landlord',
      isSessionPending: false,
      isStatsLoading: false,
      isStatsError: true,
      error: new Error('Network error'),
      stats: undefined,
    });

    expect(result.status).toBe('error');
    if (result.status === 'error') {
      expect(result.message.trim().length > 0).toBe(true);
    }
  });

  it('returns contextual empty state for landlord when all collections are empty', () => {
    expect(
      deriveDashboardOverviewState({
        userRole: 'landlord',
        isSessionPending: false,
        isStatsLoading: false,
        isStatsError: false,
        stats: emptyStats,
      })
    ).toEqual({
      status: 'empty',
      title: 'Belum Ada Aktivitas Portofolio',
      description:
        'Tambahkan Property pertama Anda agar mulai menerima Booking, Contract, dan dokumentasi Inspection.',
      actionLabel: 'Tambah Properti Pertama',
      actionHref: '/landlord/properties?add=true',
    });
  });

  it('returns contextual empty state for tenant when all collections are empty', () => {
    expect(
      deriveDashboardOverviewState({
        userRole: 'tenant',
        isSessionPending: false,
        isStatsLoading: false,
        isStatsError: false,
        stats: emptyStats,
      })
    ).toEqual({
      status: 'empty',
      title: 'Belum Ada Sewa Aktif',
      description:
        'Jelajahi Property yang tersedia untuk mengajukan Booking dan membuat Contract dengan perlindungan Escrow.',
      actionLabel: 'Cari Properti',
      actionHref: '/properties',
    });
  });

  it('returns ready state with stats when at least one collection has items', () => {
    expect(
      deriveDashboardOverviewState({
        userRole: 'landlord',
        isSessionPending: false,
        isStatsLoading: false,
        isStatsError: false,
        stats: populatedStats,
      })
    ).toEqual({
      status: 'ready',
      stats: populatedStats,
    });
  });

  it('handles omitted properties safely for empty tenant payloads', () => {
    const tenantEmptyStats: OverviewStatsData = {
      bookings: [],
      contracts: [],
    };

    expect(
      deriveDashboardOverviewState({
        userRole: 'tenant',
        isSessionPending: false,
        isStatsLoading: false,
        isStatsError: false,
        stats: tenantEmptyStats,
      })
    ).toEqual({
      status: 'empty',
      title: 'Belum Ada Sewa Aktif',
      description:
        'Jelajahi Property yang tersedia untuk mengajukan Booking dan membuat Contract dengan perlindungan Escrow.',
      actionLabel: 'Cari Properti',
      actionHref: '/properties',
    });
  });

  it('returns ready state for tenant payload without properties when a booking exists', () => {
    const tenantStats: OverviewStatsData = {
      bookings: [
        {
          id: 'bk-1',
          status: 'pending',
          startDate: '2026-01-01T00:00:00.000Z',
          endDate: '2026-06-01T00:00:00.000Z',
          createdAt: '2026-12-30T08:00:00.000Z',
          property: { name: 'Kos Melati', price: 1500000 },
        },
      ],
      contracts: [],
    };

    expect(
      deriveDashboardOverviewState({
        userRole: 'tenant',
        isSessionPending: false,
        isStatsLoading: false,
        isStatsError: false,
        stats: tenantStats,
      })
    ).toEqual({
      status: 'ready',
      stats: tenantStats,
    });
  });
});
