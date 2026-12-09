import { DisputeStatus } from '@/types/dispute';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const DISPUTE_STATUS_META: Record<
  DisputeStatus,
  { label: string; badgeClass: string }
> = {
  open: {
    label: 'Open',
    badgeClass: 'bg-info-50 text-info-700',
  },
  mediating: {
    label: 'Mediating',
    badgeClass: 'bg-warning-50 text-warning-700',
  },
  verdict_given: {
    label: 'Verdict Issued',
    badgeClass: 'bg-accent-50 text-accent-700',
  },
  accepted: {
    label: 'Accepted',
    badgeClass: 'bg-success-50 text-success-700',
  },
  escalated: {
    label: 'Escalated to Admin',
    badgeClass: 'bg-error-50 text-error-700',
  },
  closed: {
    label: 'Closed',
    badgeClass: 'bg-primary-50 text-primary-700',
  },
};

export function resolvePartyLabel(
  userId: string,
  tenantId: string,
  landlordId: string
): 'Tenant' | 'Landlord' | 'Admin' {
  if (userId === tenantId) return 'Tenant';
  if (userId === landlordId) return 'Landlord';
  return 'Admin';
}
