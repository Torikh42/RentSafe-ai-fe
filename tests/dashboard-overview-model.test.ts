import { describe, expect, it } from 'bun:test';
import { getUserInitials } from '@/lib/dashboard-format';
import { buildDashboardActionQueue } from '@/lib/dashboard-actions';
import { buildDashboardActivities } from '@/lib/dashboard-activities';
import { buildDashboardMetrics } from '@/lib/dashboard-overview-model';
import type { OverviewStatsData } from '@/hooks/queries/use-statistics';

const landlordStats: OverviewStatsData = {
  properties: [
    { id: 'p-1', name: 'Kos Melati', price: 2000000, available: false },
    { id: 'p-2', name: 'Kos Mawar', price: 1500000, available: true },
  ],
  bookings: [
    {
      id: 'b-1',
      status: 'pending',
      startDate: '2027-01-01T00:00:00.000Z',
      endDate: '2027-07-01T00:00:00.000Z',
      createdAt: '2026-12-30T09:00:00.000Z',
      property: { name: 'Kos Mawar', price: 1500000 },
      tenant: { name: 'Raka Pratama' },
    },
    {
      id: 'b-2',
      status: 'approved',
      startDate: '2026-12-01T00:00:00.000Z',
      endDate: '2027-06-01T00:00:00.000Z',
      createdAt: '2026-12-20T08:00:00.000Z',
      property: { name: 'Kos Melati', price: 2000000 },
      tenant: { name: 'Dina Lestari' },
    },
  ],
  contracts: [
    {
      id: 'c-1',
      status: 'pending_signature',
      signedByTenant: true,
      signedByLandlord: false,
      createdAt: '2026-12-29T10:00:00.000Z',
      property: { name: 'Kos Mawar' },
    },
    {
      id: 'c-2',
      status: 'pending_payment',
      signedByTenant: true,
      signedByLandlord: true,
      createdAt: '2026-12-28T11:00:00.000Z',
      property: { name: 'Kos Melati' },
    },
    {
      id: 'c-3',
      status: 'active',
      signedByTenant: true,
      signedByLandlord: true,
      createdAt: '2026-12-21T11:00:00.000Z',
      property: { name: 'Kos Melati' },
    },
  ],
};

const tenantStats: OverviewStatsData = {
  bookings: [
    {
      id: 'tb-1',
      status: 'pending',
      startDate: '2027-02-01T00:00:00.000Z',
      endDate: '2027-08-01T00:00:00.000Z',
      createdAt: '2026-12-29T07:00:00.000Z',
      property: { name: 'Kos Anggrek', price: 1800000 },
      landlord: { name: 'Pak Hendra' },
    },
    {
      id: 'tb-2',
      status: 'approved',
      startDate: '2026-12-01T00:00:00.000Z',
      endDate: '2027-06-01T00:00:00.000Z',
      createdAt: '2026-12-15T07:00:00.000Z',
      property: { name: 'Apartemen Sudirman', price: 3500000 },
      landlord: { name: 'Ibu Sari' },
    },
  ],
  contracts: [
    {
      id: 'tc-1',
      status: 'pending_payment',
      signedByTenant: true,
      signedByLandlord: true,
      createdAt: '2026-12-30T10:00:00.000Z',
      property: { name: 'Apartemen Sudirman' },
    },
    {
      id: 'tc-2',
      status: 'pending_signature',
      signedByTenant: false,
      signedByLandlord: true,
      createdAt: '2026-12-28T09:00:00.000Z',
      property: { name: 'Kos Anggrek' },
    },
  ],
};

describe('getUserInitials', () => {
  it('derives up to two uppercase initials and falls back to U', () => {
    expect(getUserInitials('Budi Santoso')).toBe('BS');
    expect(getUserInitials('Sari')).toBe('S');
    expect(getUserInitials('Ahmad Fauzi Rahman')).toBe('AF');
    expect(getUserInitials('   ')).toBe('U');
    expect(getUserInitials(null)).toBe('U');
  });
});

describe('buildDashboardMetrics', () => {
  it('builds landlord metrics emphasizing pending bookings and signatures with canonical glossary terms', () => {
    const metrics = buildDashboardMetrics('landlord', landlordStats);
    expect(metrics).toHaveLength(4);
    expect(metrics[0]?.label).toBe('Total Property');
    expect(metrics[0]?.value).toBe('2');
    expect(metrics[0]?.caption).toBe('1 berstatus terisi');
    expect(metrics[1]?.label).toBe('Menunggu Persetujuan');
    expect(metrics[1]?.value).toBe('1');
    expect(metrics[1]?.emphasize).toBe(true);
    expect(metrics[2]?.label).toBe('Perlu Tanda Tangan');
    expect(metrics[2]?.value).toBe('1');
    expect(metrics[2]?.emphasize).toBe(true);
    expect(metrics[3]?.value).toBe('Rp 2.000.000');
    expect(metrics[3]?.isCurrency).toBe(true);
    expect(metrics[3]?.caption).toBe('Dari Property berstatus terisi');
  });

  it('builds tenant metrics emphasizing signatures and payments safely without properties', () => {
    const metrics = buildDashboardMetrics('tenant', tenantStats);
    expect(metrics).toHaveLength(4);
    expect(metrics[0]?.label).toBe('Sewa Aktif');
    expect(metrics[0]?.value).toBe('1');
    expect(metrics[1]?.label).toBe('Perlu Tanda Tangan');
    expect(metrics[1]?.value).toBe('1');
    expect(metrics[1]?.emphasize).toBe(true);
    expect(metrics[2]?.label).toBe('Menunggu Pembayaran');
    expect(metrics[2]?.value).toBe('1');
    expect(metrics[2]?.emphasize).toBe(true);
    expect(metrics[3]?.value).toBe('Rp 3.500.000');
    expect(metrics[3]?.isCurrency).toBe(true);
  });
});

describe('buildDashboardActionQueue', () => {
  it('orders landlord action queue by pending booking, signature, then payment', () => {
    const queue = buildDashboardActionQueue('landlord', landlordStats);
    expect(queue).toHaveLength(3);
    expect(queue[0]?.href).toBe('/landlord/bookings');
    expect(queue[0]?.ctaLabel).toBe('Tinjau Booking');
    expect(queue[1]?.href).toBe('/contracts/c-1');
    expect(queue[1]?.ctaLabel).toBe('Tanda Tangani');
    expect(queue[2]?.href).toBe('/contracts/c-2');
    expect(queue[2]?.ctaLabel).toBe('Lihat Contract');
  });

  it('orders tenant action queue by signature, escrow payment, then pending booking', () => {
    const queue = buildDashboardActionQueue('tenant', tenantStats);
    expect(queue).toHaveLength(3);
    expect(queue[0]?.href).toBe('/contracts/tc-2');
    expect(queue[0]?.ctaLabel).toBe('Tanda Tangani');
    expect(queue[1]?.href).toBe('/contracts/tc-1/pay');
    expect(queue[1]?.ctaLabel).toBe('Bayar Escrow');
    expect(queue[2]?.href).toBe('/properties');
    expect(queue[2]?.ctaLabel).toBe('Lihat Property');
  });

  it('returns empty queue when user has active data with no pending actions', () => {
    const caughtUp: OverviewStatsData = {
      properties: [{ id: 'p-1', available: false, price: 1000000 }],
      bookings: [
        {
          id: 'b-9',
          status: 'approved',
          startDate: '2026-12-01T00:00:00.000Z',
          endDate: '2027-06-01T00:00:00.000Z',
          createdAt: '2026-12-01T00:00:00.000Z',
        },
      ],
      contracts: [
        {
          id: 'c-9',
          status: 'active',
          signedByTenant: true,
          signedByLandlord: true,
          createdAt: '2026-12-02T00:00:00.000Z',
        },
      ],
    };

    expect(buildDashboardActionQueue('landlord', caughtUp)).toEqual([]);
    expect(buildDashboardActionQueue('tenant', caughtUp)).toEqual([]);
  });

  it('returns all pending action items without silent truncation', () => {
    const manyPending: OverviewStatsData = {
      bookings: Array.from({ length: 8 }, (_, idx) => ({
        id: `b-${idx}`,
        status: 'pending',
        startDate: '2027-01-01T00:00:00.000Z',
        endDate: '2027-06-01T00:00:00.000Z',
        createdAt: `2026-12-${String(10 + idx).padStart(2, '0')}T08:00:00.000Z`,
        property: { name: `Kos ${idx}`, price: 1000000 },
      })),
      contracts: [],
    };

    expect(buildDashboardActionQueue('landlord', manyPending)).toHaveLength(8);
  });
});

describe('buildDashboardActivities', () => {
  it('sorts activities newest-first with stable keys, Indonesian dates, and max 5 items', () => {
    const items = buildDashboardActivities(landlordStats);
    expect(items).toHaveLength(5);
    expect(items[0]?.id).toBe('booking-b-1');
    expect(items[1]?.id).toBe('contract-c-1');
    expect(items[2]?.id).toBe('contract-c-2');
    expect(items[0]?.formattedTime).toContain('2026');
    expect(items[0]?.title).toBe('Pengajuan Booking baru');
  });
});
