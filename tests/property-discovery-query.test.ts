import { describe, expect, it } from 'bun:test';
import {
  buildDiscoveryHydrationOptions,
  hasActiveDiscoveryFilters,
  isSameDiscoveryFilters,
  toInfiniteInitialData,
} from '@/lib/property-discovery-query';
import type { ListPropertiesResponse } from '@/lib/api/types.gen';

const samplePage: ListPropertiesResponse = {
  message: 'ok',
  data: [
    {
      id: 'prop-1',
      name: 'Kos Melati',
      address: 'Jl. Margonda No. 1, Depok',
      price: 1500000,
      available: true,
      landlordId: 'landlord-1',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ],
  pagination: {
    limit: 12,
    hasNext: false,
  },
};

const UPDATED_AT = 1_700_000_000_000;

describe('property discovery hydration helpers', () => {
  it('detects active discovery filters accurately', () => {
    expect(hasActiveDiscoveryFilters({ query: '' })).toBe(false);
    expect(hasActiveDiscoveryFilters({ query: 'depok' })).toBe(true);
    expect(hasActiveDiscoveryFilters({ query: '', minPrice: 1_000_000 })).toBe(
      true
    );
    expect(hasActiveDiscoveryFilters({ query: '', maxPrice: 3_000_000 })).toBe(
      true
    );
    expect(hasActiveDiscoveryFilters({ query: '', available: false })).toBe(
      true
    );
  });

  it('compares filter snapshots structurally', () => {
    expect(
      isSameDiscoveryFilters(
        { query: 'depok', minPrice: 1000, available: true },
        { query: 'depok', minPrice: 1000, available: true }
      )
    ).toBe(true);
    expect(
      isSameDiscoveryFilters(
        { query: 'depok', available: true },
        { query: 'bandung', available: true }
      )
    ).toBe(false);
    expect(
      isSameDiscoveryFilters(
        { query: '', available: true },
        { query: '', available: undefined }
      )
    ).toBe(false);
  });

  it('wraps a server page as InfiniteData with undefined initial pageParam', () => {
    expect(toInfiniteInitialData(samplePage)).toEqual({
      pages: [samplePage],
      pageParams: [undefined],
    });
  });

  it('hydrates unfiltered list query when SSR load has no active filters', () => {
    const result = buildDiscoveryHydrationOptions({
      initialData: samplePage,
      initialDataUpdatedAt: UPDATED_AT,
      initialFilters: { query: '' },
      currentFilters: { query: '' },
    });

    expect(result.listEnabled).toBe(true);
    expect(result.searchEnabled).toBe(false);
    expect(result.listInitialData).toEqual({
      pages: [samplePage],
      pageParams: [undefined],
    });
    expect(result.listInitialDataUpdatedAt).toBe(UPDATED_AT);
    expect(result.searchInitialData).toBeUndefined();
    expect(result.searchInitialDataUpdatedAt).toBeUndefined();
  });

  it('hydrates search query when SSR filters match active client filters', () => {
    const filters = { query: 'depok', minPrice: 1_000_000, available: true };
    const result = buildDiscoveryHydrationOptions({
      initialData: samplePage,
      initialDataUpdatedAt: UPDATED_AT,
      initialFilters: filters,
      currentFilters: { ...filters },
    });

    expect(result.listEnabled).toBe(false);
    expect(result.searchEnabled).toBe(true);
    expect(result.searchInitialData).toEqual({
      pages: [samplePage],
      pageParams: [undefined],
    });
    expect(result.searchInitialDataUpdatedAt).toBe(UPDATED_AT);
    expect(result.listInitialData).toBeUndefined();
    expect(result.listInitialDataUpdatedAt).toBeUndefined();
  });

  it('does not leak SSR initialData when user changes search filters', () => {
    const result = buildDiscoveryHydrationOptions({
      initialData: samplePage,
      initialDataUpdatedAt: UPDATED_AT,
      initialFilters: { query: 'depok' },
      currentFilters: { query: 'bandung' },
    });

    expect(result.listEnabled).toBe(false);
    expect(result.searchEnabled).toBe(true);
    expect(result.searchInitialData).toBeUndefined();
    expect(result.listInitialData).toBeUndefined();
  });

  it('disables search hydration and enables fresh list fetch when clearing SSR filters', () => {
    const result = buildDiscoveryHydrationOptions({
      initialData: samplePage,
      initialDataUpdatedAt: UPDATED_AT,
      initialFilters: { query: 'depok' },
      currentFilters: { query: '' },
    });

    expect(result.listEnabled).toBe(true);
    expect(result.searchEnabled).toBe(false);
    expect(result.listInitialData).toBeUndefined();
    expect(result.searchInitialData).toBeUndefined();
  });

  it('returns undefined initialData when server did not provide initialData', () => {
    const result = buildDiscoveryHydrationOptions({
      initialData: undefined,
      initialDataUpdatedAt: UPDATED_AT,
      initialFilters: { query: '' },
      currentFilters: { query: '' },
    });

    expect(result.listEnabled).toBe(true);
    expect(result.searchEnabled).toBe(false);
    expect(result.listInitialData).toBeUndefined();
    expect(result.listInitialDataUpdatedAt).toBeUndefined();
  });
});
