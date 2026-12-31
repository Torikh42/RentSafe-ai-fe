import Link from 'next/link';
import Image from 'next/image';
import type { DashboardNavGroup } from '@/components/layout/dashboard-nav';
import { DashboardNavList } from '@/components/layout/DashboardNavList';

interface SidebarProps {
  navGroups: readonly DashboardNavGroup[];
  pathname: string;
  userName: string;
  roleLabel: string;
  onSignOut: () => void;
}

export function Sidebar({
  navGroups,
  pathname,
  userName,
  roleLabel,
  onSignOut,
}: SidebarProps) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-secondary-200 bg-white text-primary-900 lg:flex">
      <div className="flex h-16 items-center border-b border-secondary-200 px-5">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none"
        >
          <div className="relative h-8 w-8 overflow-hidden rounded-lg border border-secondary-200 bg-white">
            <Image
              src="/images/logo.jpg"
              alt="RentSafe AI"
              fill
              sizes="32px"
              className="object-cover"
            />
          </div>
          <span className="text-base font-bold tracking-tight text-primary-900">
            RentSafe <span className="text-accent-700">AI</span>
          </span>
        </Link>
      </div>

      <DashboardNavList
        navGroups={navGroups}
        pathname={pathname}
        userName={userName}
        roleLabel={roleLabel}
        ariaLabel="Navigasi dashboard"
        onSignOut={onSignOut}
      />
    </aside>
  );
}
