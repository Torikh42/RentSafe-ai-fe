export type UserRole = 'tenant' | 'landlord' | 'admin';

export interface SessionLike {
  user?: {
    id?: string;
    role?: string | null;
  } | null;
}

export interface AccessGuardInput {
  isPending: boolean;
  session: SessionLike | null | undefined;
  pathname: string;
  hasTransientError: boolean;
  reverified: boolean;
}

export type AccessDecision =
  | { action: 'loading' }
  | { action: 'reverify' }
  | { action: 'error' }
  | { action: 'redirect'; to: '/login' | '/dashboard' }
  | { action: 'allow'; role: UserRole };

const LANDLORD_ROLES = new Set<UserRole>(['landlord', 'admin']);

export function normalizeRole(rawRole: string | null | undefined): UserRole {
  if (rawRole === 'landlord' || rawRole === 'admin' || rawRole === 'tenant') {
    return rawRole;
  }
  return 'tenant';
}

export function isLandlordRoute(pathname: string): boolean {
  return pathname === '/landlord' || pathname.startsWith('/landlord/');
}

export function isTransientSessionError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const status = (error as { status?: unknown }).status;
  if (typeof status === 'number') {
    return status >= 500 || status === 0;
  }
  return true;
}

export function decideDashboardAccess(input: AccessGuardInput): AccessDecision {
  if (input.isPending) {
    return { action: 'loading' };
  }

  if (!input.session) {
    if (input.hasTransientError) {
      return input.reverified ? { action: 'error' } : { action: 'reverify' };
    }
    return { action: 'redirect', to: '/login' };
  }

  const role = normalizeRole(input.session.user?.role);
  if (isLandlordRoute(input.pathname) && !LANDLORD_ROLES.has(role)) {
    return { action: 'redirect', to: '/dashboard' };
  }

  return { action: 'allow', role };
}
