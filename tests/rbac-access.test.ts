import { describe, expect, it } from 'bun:test';
import {
  decideDashboardAccess,
  isLandlordRoute,
  isTransientSessionError,
} from '../src/lib/auth/access-guard';

describe('isLandlordRoute', () => {
  it('matches landlord management routes and rejects shared routes', () => {
    expect(isLandlordRoute('/landlord/properties')).toBe(true);
    expect(isLandlordRoute('/landlord/bookings')).toBe(true);
    expect(isLandlordRoute('/landlord/contracts')).toBe(true);
    expect(isLandlordRoute('/landlord/properties/abc-123/inspect')).toBe(true);
    expect(isLandlordRoute('/landlord')).toBe(true);

    expect(isLandlordRoute('/dashboard')).toBe(false);
    expect(isLandlordRoute('/contracts')).toBe(false);
    expect(isLandlordRoute('/payments')).toBe(false);
    expect(isLandlordRoute('/disputes')).toBe(false);
    expect(isLandlordRoute('/landlordship')).toBe(false);
  });
});

describe('decideDashboardAccess', () => {
  it('returns loading while session check is pending', () => {
    expect(
      decideDashboardAccess({
        isPending: true,
        session: null,
        pathname: '/dashboard',
        hasTransientError: false,
        reverified: false,
      })
    ).toEqual({ action: 'loading' });
  });

  it('re-verifies once on transient error and shows error state if retry fails', () => {
    expect(
      decideDashboardAccess({
        isPending: false,
        session: null,
        pathname: '/dashboard',
        hasTransientError: true,
        reverified: false,
      })
    ).toEqual({ action: 'reverify' });

    expect(
      decideDashboardAccess({
        isPending: false,
        session: null,
        pathname: '/dashboard',
        hasTransientError: true,
        reverified: true,
      })
    ).toEqual({ action: 'error' });
  });

  it('redirects unauthenticated visitors to login when no transient error occurred', () => {
    expect(
      decideDashboardAccess({
        isPending: false,
        session: null,
        pathname: '/dashboard',
        hasTransientError: false,
        reverified: false,
      })
    ).toEqual({ action: 'redirect', to: '/login' });
  });

  it('blocks tenant and unknown roles from landlord routes', () => {
    const landlordPaths = [
      '/landlord/properties',
      '/landlord/bookings',
      '/landlord/contracts',
      '/landlord/properties/prop-1/inspect',
    ];

    for (const pathname of landlordPaths) {
      expect(
        decideDashboardAccess({
          isPending: false,
          session: { user: { id: 'u1', role: 'tenant' } },
          pathname,
          hasTransientError: false,
          reverified: false,
        })
      ).toEqual({ action: 'redirect', to: '/dashboard' });

      expect(
        decideDashboardAccess({
          isPending: false,
          session: { user: { id: 'u2' } },
          pathname,
          hasTransientError: false,
          reverified: false,
        })
      ).toEqual({ action: 'redirect', to: '/dashboard' });
    }
  });

  it('allows landlord and admin on landlord and shared routes', () => {
    for (const role of ['landlord', 'admin']) {
      expect(
        decideDashboardAccess({
          isPending: false,
          session: { user: { id: 'u1', role } },
          pathname: '/landlord/properties',
          hasTransientError: false,
          reverified: false,
        })
      ).toEqual({ action: 'allow', role });

      expect(
        decideDashboardAccess({
          isPending: false,
          session: { user: { id: 'u1', role } },
          pathname: '/dashboard',
          hasTransientError: false,
          reverified: false,
        })
      ).toEqual({ action: 'allow', role });
    }
  });

  it('allows tenant on shared dashboard routes', () => {
    for (const pathname of [
      '/dashboard',
      '/contracts',
      '/payments',
      '/disputes',
    ]) {
      expect(
        decideDashboardAccess({
          isPending: false,
          session: { user: { id: 'u1', role: 'tenant' } },
          pathname,
          hasTransientError: false,
          reverified: false,
        })
      ).toEqual({ action: 'allow', role: 'tenant' });
    }
  });
});

describe('isTransientSessionError', () => {
  it('treats network errors and 5xx as transient while 4xx is deterministic', () => {
    expect(isTransientSessionError(new TypeError('Failed to fetch'))).toBe(
      true
    );
    expect(isTransientSessionError({ status: 0 })).toBe(true);
    expect(isTransientSessionError({ status: 502 })).toBe(true);
    expect(isTransientSessionError({ status: 500 })).toBe(true);
    expect(isTransientSessionError({ status: 401 })).toBe(false);
    expect(isTransientSessionError({ status: 403 })).toBe(false);
    expect(isTransientSessionError(null)).toBe(false);
  });
});
