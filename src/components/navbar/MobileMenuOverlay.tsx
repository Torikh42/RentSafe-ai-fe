import { useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';

interface NavLink {
  name: string;
  href: string;
}

interface MobileMenuOverlayProps {
  isMobileMenuOpen: boolean;
  navLinks: NavLink[];
  session: unknown;
  firstName: string;
  userRole: string | undefined;
  setMobileMenuOpen: (open: boolean) => void;
  handleSignOut: () => Promise<void>;
}

export function MobileMenuOverlay({
  isMobileMenuOpen,
  navLinks,
  session,
  firstName,
  userRole,
  setMobileMenuOpen,
  handleSignOut,
}: MobileMenuOverlayProps) {
  const containerRef = useRef<HTMLElement>(null);

  const closeAndRestoreFocus = useCallback(() => {
    const trigger = document.querySelector<HTMLElement>(
      '[aria-controls="mobile-menu-overlay"]'
    );
    setMobileMenuOpen(false);
    trigger?.focus();
  }, [setMobileMenuOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const firstFocusable = containerRef.current?.querySelector<HTMLElement>(
      'a[href], button:not(:disabled)'
    );
    firstFocusable?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeAndRestoreFocus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen, closeAndRestoreFocus]);

  if (!isMobileMenuOpen) return null;

  return (
    <nav
      ref={containerRef}
      id="mobile-menu-overlay"
      aria-label="Mobile navigation"
      className="fixed inset-x-4 top-20 z-40 animate-in border border-secondary-300 bg-white p-6 text-left shadow-none duration-150 fade-in slide-in-from-top-2 motion-reduce:animate-none md:hidden"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 border-b border-secondary-200 pb-6">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="font-mono text-[13px] font-semibold tracking-widest text-secondary-600 uppercase hover:text-primary-900"
              onClick={closeAndRestoreFocus}
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          {session ? (
            <>
              <div className="mb-2 font-mono text-[11px] text-secondary-600 uppercase">
                Logged in as{' '}
                <span className="font-bold text-primary-900">{firstName}</span>
              </div>
              {userRole === 'landlord' && (
                <Link
                  href="/landlord/properties"
                  className="flex min-h-11 w-full items-center justify-center rounded border border-secondary-300 bg-secondary-50 py-3 font-mono text-[11px] font-bold tracking-widest text-primary-900 uppercase transition-colors hover:bg-secondary-100"
                  onClick={closeAndRestoreFocus}
                >
                  My Properties
                </Link>
              )}
              <Link
                href="/dashboard"
                className="flex min-h-11 w-full items-center justify-center rounded bg-primary-900 py-3 font-mono text-[11px] font-bold tracking-widest text-white uppercase transition-colors hover:bg-primary-800"
                onClick={closeAndRestoreFocus}
              >
                Go to Dashboard
              </Link>
              <button
                type="button"
                onClick={() => {
                  void handleSignOut().finally(closeAndRestoreFocus);
                }}
                className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded border border-secondary-300 bg-transparent py-3 font-mono text-[11px] font-bold tracking-widest text-secondary-600 uppercase transition-colors hover:bg-secondary-50"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="flex min-h-11 w-full items-center justify-center rounded border border-secondary-300 bg-transparent py-3 font-mono text-[11px] font-bold tracking-widest text-secondary-600 uppercase transition-colors hover:bg-secondary-50"
                onClick={closeAndRestoreFocus}
              >
                Login
              </Link>
              <Link
                href="/register"
                className="flex min-h-11 w-full items-center justify-center rounded bg-primary-900 py-3 font-mono text-[11px] font-bold tracking-widest text-white uppercase transition-colors hover:bg-primary-800"
                onClick={closeAndRestoreFocus}
              >
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
