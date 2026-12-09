import { describe, expect, it } from 'bun:test';
import { queryKeys } from '@/lib/query-keys';

describe('queryKeys hierarchy', () => {
  it('properties keys share canonical root prefix', () => {
    expect(queryKeys.properties.all).toEqual(['properties']);
    expect(queryKeys.properties.lists()).toEqual(['properties', 'list']);
    expect(queryKeys.properties.list(12)).toEqual([
      'properties',
      'list',
      { limit: 12 },
    ]);
    expect(queryKeys.properties.mine()).toEqual(['properties', 'mine']);
    expect(queryKeys.properties.detail('prop_1')).toEqual([
      'properties',
      'detail',
      'prop_1',
    ]);
  });

  it('contracts and disputes preserve detail hierarchy', () => {
    expect(queryKeys.contracts.fairness('ctr_1')).toEqual([
      'contracts',
      'detail',
      'ctr_1',
      'fairness',
    ]);
    expect(queryKeys.disputes.list('open')).toEqual([
      'disputes',
      'list',
      { status: 'open' },
    ]);
    expect(queryKeys.disputes.detail('dsp_1')).toEqual([
      'disputes',
      'detail',
      'dsp_1',
    ]);
  });

  it('escrows, payments, bookings, inspections, and statistics stay isolated', () => {
    const roots = new Set([
      queryKeys.properties.all[0],
      queryKeys.bookings.all[0],
      queryKeys.contracts.all[0],
      queryKeys.inspections.all[0],
      queryKeys.escrows.all[0],
      queryKeys.payments.all[0],
      queryKeys.disputes.all[0],
      queryKeys.statistics.all[0],
      queryKeys.users.all[0],
    ]);
    expect(roots.size).toBe(9);
  });
});
