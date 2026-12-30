'use client';

import Link from 'next/link';
import { useQueryClient } from '@tanstack/react-query';
import { useSession, signOut } from '@/lib/auth-client';
import { setObservabilityUser } from '@/lib/observability/error-reporter';
import { useRouter } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useUiStore } from '@/store/ui-store';
import { DesktopNav } from './navbar/DesktopNav';
import { MobileMenuOverlay } from './navbar/MobileMenuOverlay';

export function Navbar() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const router = useRouter();
  const isMobileMenuOpen = useUiStore((state) => state.isMobileMenuOpen);
  const setMobileMenuOpen = useUiStore((state) => state.setMobileMenuOpen);

  const handleSignOut = async () => {
    await signOut();
    queryClient.clear();
    setObservabilityUser(null);
    router.push('/');
    setMobileMenuOpen(false);
  };

  const firstName = session?.user?.name?.split(' ')[0] || 'Tenant';
  const userRole = (session?.user as { role?: string } | undefined)?.role;

  const navLinks = [{ name: 'Properties', href: '/properties' }];

  return (
    <>
      <nav className="sticky top-0 z-50 w-full border-b border-secondary-300 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-12 xl:px-16">
          <Link
            href="/"
            className="font-display text-xl font-bold tracking-tight text-primary-900 transition-colors hover:text-primary-700"
            onClick={() => setMobileMenuOpen(false)}
          >
            RentSafe AI
          </Link>

          <DesktopNav
            navLinks={navLinks}
            session={session}
            firstName={firstName}
            userRole={userRole}
            handleSignOut={handleSignOut}
          />

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-4 md:hidden">
            {session && !isMobileMenuOpen && (
              <Link
                href="/dashboard"
                className="rounded bg-primary-900 px-4 py-2 font-mono text-[10px] font-bold tracking-widest text-white uppercase transition-colors hover:bg-primary-800"
              >
                Dashboard
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded border border-secondary-200 bg-secondary-50 text-primary-900 transition-colors hover:bg-secondary-100"
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu-overlay"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <MobileMenuOverlay
        isMobileMenuOpen={isMobileMenuOpen}
        navLinks={navLinks}
        session={session}
        firstName={firstName}
        userRole={userRole}
        setMobileMenuOpen={setMobileMenuOpen}
        handleSignOut={handleSignOut}
      />
    </>
  );
}
