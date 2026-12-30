import Link from 'next/link';
import Image from 'next/image';
import { LogOut } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles: string[];
}

interface MobileTopbarProps {
  visibleNav: NavItem[];
  pathname: string;
  onSignOut: () => void;
}

export function MobileTopbar({
  visibleNav,
  pathname,
  onSignOut,
}: MobileTopbarProps) {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab');

  const checkActive = (href: string) => {
    if (href.includes('?tab=')) {
      const tabName = href.split('?tab=')[1];
      return currentTab === tabName;
    }
    if (href === '/dashboard') {
      return pathname === '/dashboard' && !currentTab;
    }
    return pathname === href;
  };

  return (
    <div className="lg:hidden h-16 flex items-center justify-between px-6 border-b border-primary-100 bg-white/95 sticky top-0 z-20">
      <Link href="/" className="flex items-center gap-2.5">
        <div className="relative w-7 h-7 rounded-lg bg-white overflow-hidden shadow-md">
          <Image
            src="/images/logo.jpg"
            alt="RentSafe AI"
            fill
            sizes="28px"
            className="object-cover"
          />
        </div>
        <span className="font-bold text-primary-900 text-base tracking-tight">
          RentSafe <span className="text-accent-500">AI</span>
        </span>
      </Link>
      <div className="flex items-center gap-1">
        {visibleNav.map((item) => {
          const isActive = checkActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-11 w-11 items-center justify-center rounded-xl text-sm transition-colors duration-200 ${
                isActive
                  ? 'border border-accent-500/30 bg-accent-50 text-accent-700'
                  : 'text-secondary-600 hover:bg-primary-50/50 hover:text-primary-900'
              }`}
              title={item.label}
            >
              {item.icon}
            </Link>
          );
        })}
        <div className="mx-1 h-6 w-px bg-primary-100" />
        <button
          type="button"
          onClick={onSignOut}
          aria-label="Sign out"
          className="flex h-11 w-11 items-center justify-center rounded-xl text-secondary-600 transition-colors duration-200 hover:bg-error-50 hover:text-error-700"
          title="Sign Out"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
