import Link from 'next/link';
import Image from 'next/image';
import { User, ChevronRight, Home, LogOut } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles: string[];
}

interface SidebarProps {
  visibleNav: NavItem[];
  pathname: string;
  firstName: string;
  roleLabel: string;
  onSignOut: () => void;
}

export function Sidebar({
  visibleNav,
  pathname,
  firstName,
  roleLabel,
  onSignOut,
}: SidebarProps) {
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
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-white/5 bg-secondary-950 text-white lg:flex">
      {/* Brand */}
      <div className="flex h-20 items-center border-b border-white/5 px-8">
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative h-9 w-9 overflow-hidden rounded-xl bg-white shadow-lg shadow-black/20 transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/images/logo.jpg"
              alt="RentSafe AI Logo"
              fill
              sizes="36px"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-lg leading-tight font-bold tracking-tight text-white transition-colors group-hover:text-accent-500">
              RentSafe <span className="text-accent-500">AI</span>
            </span>
            <span className="text-[10px] font-semibold tracking-[0.2em] text-secondary-400 uppercase">
              Portal Sewa
            </span>
          </div>
        </Link>
      </div>

      {/* User profile card */}
      <div className="px-6 py-6">
        <div className="flex items-center gap-4 rounded-2xl border border-white/5 bg-white/5 p-4">
          <div className="relative">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-tr from-primary-600 to-accent-500 p-[2px]">
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-secondary-950">
                <User
                  className="h-5 w-5 text-secondary-300"
                  aria-hidden="true"
                />
              </div>
            </div>
            <div className="absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-secondary-950 bg-success-500 shadow-sm" />
          </div>
          <div className="min-w-0">
            <p className="mb-1 truncate text-sm leading-none font-bold text-white">
              {firstName}
            </p>
            <span className="inline-flex items-center rounded-full border border-accent-500/20 bg-accent-500/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-accent-400 uppercase">
              {roleLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-2">
        <p className="mb-4 px-4 text-[10px] font-bold tracking-[0.2em] text-secondary-400 uppercase">
          Management
        </p>
        {visibleNav.map((item) => {
          const isActive = checkActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-300 ${
                isActive
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-secondary-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-0 h-6 w-1 -translate-y-1/2 rounded-r-full bg-accent-500 transition-all duration-200 motion-reduce:transition-none"
                />
              )}
              <span
                className={
                  isActive
                    ? 'text-accent-500'
                    : 'text-secondary-300 transition-colors group-hover:text-white'
                }
              >
                {item.icon}
              </span>
              {item.label}
              {isActive && (
                <ChevronRight className="ml-auto h-4 w-4 text-accent-500/50" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer actions */}
      <div className="space-y-2 border-t border-white/5 p-6">
        <Link
          href="/"
          className="flex items-center gap-3.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-secondary-300 transition-all duration-200 hover:bg-white/5 hover:text-white"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-secondary-300 transition-all duration-200 hover:bg-error-500/10 hover:text-error-400"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
