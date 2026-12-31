import Link from 'next/link';
import { Home, LogOut } from 'lucide-react';
import { getUserInitials } from '@/lib/dashboard-format';
import {
  isNavItemActive,
  type DashboardNavGroup,
} from '@/components/layout/dashboard-nav';

interface DashboardNavListProps {
  navGroups: readonly DashboardNavGroup[];
  pathname: string;
  userName: string;
  roleLabel: string;
  ariaLabel: string;
  onSignOut: () => void;
  onNavigate?: () => void;
}

export function DashboardNavList({
  navGroups,
  pathname,
  userName,
  roleLabel,
  ariaLabel,
  onSignOut,
  onNavigate,
}: DashboardNavListProps) {
  const initials = getUserInitials(userName);

  return (
    <>
      <nav
        aria-label={ariaLabel}
        className="flex-1 space-y-6 overflow-y-auto px-3 py-5"
      >
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-3 text-xs font-medium text-secondary-600">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = isNavItemActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={isActive ? 'page' : undefined}
                      className={`relative flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none lg:min-h-10 ${
                        isActive
                          ? 'bg-primary-50 font-semibold text-primary-900'
                          : 'font-medium text-secondary-600 hover:bg-secondary-50 hover:text-primary-900'
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-2 left-0 w-1 rounded-r bg-accent-500"
                        />
                      )}
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-primary-700' : 'text-secondary-500'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-secondary-200 p-4">
        <div className="mb-3 flex items-center gap-3 px-1">
          <div
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-xs font-semibold text-primary-700"
          >
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-primary-900">
              {userName}
            </p>
            <p className="text-xs text-secondary-600">{roleLabel}</p>
          </div>
        </div>

        <div className="space-y-0.5">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-secondary-600 transition-colors hover:bg-secondary-50 hover:text-primary-900 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none lg:min-h-10"
          >
            <Home className="h-4 w-4 text-secondary-500" aria-hidden="true" />
            Beranda
          </Link>
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              onSignOut();
            }}
            className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-secondary-600 transition-colors hover:bg-error-50 hover:text-error-700 focus-visible:ring-2 focus-visible:ring-error-500 focus-visible:outline-none lg:min-h-10"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Keluar
          </button>
        </div>
      </div>
    </>
  );
}
