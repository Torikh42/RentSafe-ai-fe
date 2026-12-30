import { describe, expect, it } from 'bun:test';
import {
  DISPUTE_STATUS_META,
  formatCurrency,
  formatDateTime,
  resolvePartyLabel,
} from '@/components/features/disputes/dispute-helpers';
import type { DisputeStatus } from '@/types/dispute';

describe('dispute helpers', () => {
  it('formats IDR currency without decimals using Indonesian locale grouping', () => {
    const formatted = formatCurrency(2500000);
    expect(formatted).toContain('2.500.000');
    expect(formatted).toContain('Rp');
  });

  it('formats ISO timestamps into readable date-time strings', () => {
    const formatted = formatDateTime('2026-06-15T10:30:00.000Z');
    expect(formatted).toContain('Jun');
    expect(formatted).toContain('2026');
  });

  it('provides semantic badge classes and labels for every Dispute status', () => {
    const statuses: DisputeStatus[] = [
      'open',
      'mediating',
      'verdict_given',
      'accepted',
      'escalated',
      'closed',
    ];

    for (const status of statuses) {
      const meta = DISPUTE_STATUS_META[status];
      expect(meta.label.trim().length > 0).toBe(true);
      expect(meta.badgeClass.includes('text-')).toBe(true);
      expect(meta.badgeClass.includes('bg-')).toBe(true);
      expect(meta.badgeClass.includes('red-')).toBe(false);
      expect(meta.badgeClass.includes('green-')).toBe(false);
      expect(meta.badgeClass.includes('amber-')).toBe(false);
    }
  });

  it('resolves party role labels accurately for Tenant, Landlord, and Admin', () => {
    expect(resolvePartyLabel('u-tenant', 'u-tenant', 'u-landlord')).toBe(
      'Tenant'
    );
    expect(resolvePartyLabel('u-landlord', 'u-tenant', 'u-landlord')).toBe(
      'Landlord'
    );
    expect(resolvePartyLabel('u-admin', 'u-tenant', 'u-landlord')).toBe(
      'Admin'
    );
  });
});
