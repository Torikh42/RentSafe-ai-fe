import {
  Building2,
  Calendar,
  CreditCard,
  FileText,
  LayoutDashboard,
  Scale,
  type LucideIcon,
} from 'lucide-react';
import type { UserRole } from '@/lib/auth/access-guard';

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: readonly UserRole[];
}

export interface DashboardNavGroup {
  label: string;
  items: readonly DashboardNavItem[];
}

export const DASHBOARD_NAV_GROUPS: readonly DashboardNavGroup[] = [
  {
    label: 'Ringkasan',
    items: [
      {
        label: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
        roles: ['landlord', 'tenant', 'admin'],
      },
    ],
  },
  {
    label: 'Operasional',
    items: [
      {
        label: 'Booking',
        href: '/landlord/bookings',
        icon: Calendar,
        roles: ['landlord'],
      },
      {
        label: 'Property',
        href: '/landlord/properties',
        icon: Building2,
        roles: ['landlord'],
      },
    ],
  },
  {
    label: 'Legal & Dana',
    items: [
      {
        label: 'Contract',
        href: '/contracts',
        icon: FileText,
        roles: ['landlord', 'tenant', 'admin'],
      },
      {
        label: 'Pembayaran',
        href: '/payments',
        icon: CreditCard,
        roles: ['landlord', 'tenant', 'admin'],
      },
      {
        label: 'Dispute',
        href: '/disputes',
        icon: Scale,
        roles: ['landlord', 'tenant', 'admin'],
      },
    ],
  },
];

export function filterNavGroupsByRole(role: UserRole): DashboardNavGroup[] {
  return DASHBOARD_NAV_GROUPS.map((group) => ({
    label: group.label,
    items: group.items.filter((item) => item.roles.includes(role)),
  })).filter((group) => group.items.length > 0);
}

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === '/dashboard') {
    return pathname === '/dashboard';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getActiveSectionLabel(
  pathname: string,
  groups: readonly DashboardNavGroup[]
): string {
  for (const group of groups) {
    for (const item of group.items) {
      if (isNavItemActive(pathname, item.href)) {
        return item.label;
      }
    }
  }
  return 'Dashboard';
}
