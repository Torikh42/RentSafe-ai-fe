'use client';

import { useEffect, useRef, useState, Suspense } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  Loader2,
  Building2,
  LayoutDashboard,
  Calendar,
  FileText,
  CreditCard,
  Scale,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { signOut, useSession } from '@/lib/auth-client';
import { decideDashboardAccess } from '@/lib/auth/access-guard';
import { setObservabilityUser } from '@/lib/observability/error-reporter';
import { useHydrated } from '@/hooks/use-hydrated';
import { Sidebar } from '@/components/layout/Sidebar';
import { MobileTopbar } from '@/components/layout/MobileTopbar';
import { SessionErrorFallback } from '@/components/layout/SessionErrorFallback';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles: string[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: <LayoutDashboard className="w-4 h-4" />,
    roles: ['landlord', 'tenant', 'admin'],
  },
  {
    label: 'Bookings',
    href: '/landlord/bookings',
    icon: <Calendar className="w-4 h-4" />,
    roles: ['landlord'],
  },
  {
    label: 'Properties',
    href: '/landlord/properties',
    icon: <Building2 className="w-4 h-4" />,
    roles: ['landlord'],
  },
  {
    label: 'Contracts',
    href: '/contracts',
    icon: <FileText className="w-4 h-4" />,
    roles: ['landlord', 'tenant', 'admin'],
  },
  {
    label: 'Payments',
    href: '/payments',
    icon: <CreditCard className="w-4 h-4" />,
    roles: ['landlord', 'tenant', 'admin'],
  },
  {
    label: 'Disputes',
    href: '/disputes',
    icon: <Scale className="w-4 h-4" />,
    roles: ['landlord', 'tenant', 'admin'],
  },
];

function AuthLoadingShell() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-14 w-14 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-accent-500/20 animate-ping" />
          <Loader2
            className="h-7 w-7 animate-spin text-accent-500"
            aria-hidden="true"
          />
        </div>
        <p className="text-sm text-primary-500 tracking-widest uppercase font-medium animate-pulse">
          Authenticating
        </p>
      </div>
    </div>
  );
}

export default function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, isPending, error, refetch } = useSession();
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const mounted = useHydrated();
  const [reverified, setReverified] = useState(false);
  const reverifyStartedRef = useRef(false);

  const decision = decideDashboardAccess({
    isPending: !mounted || isPending,
    session,
    pathname,
    hasTransientError: Boolean(error && !session),
    reverified,
  });

  const redirectTo = decision.action === 'redirect' ? decision.to : null;

  useEffect(() => {
    if (session) {
      reverifyStartedRef.current = false;
      return;
    }

    if (decision.action === 'reverify' && !reverifyStartedRef.current) {
      reverifyStartedRef.current = true;
      void Promise.resolve(refetch()).finally(() => setReverified(true));
      return;
    }

    if (redirectTo) {
      router.replace(redirectTo);
    }
  }, [decision.action, redirectTo, session, refetch, router]);

  const handleRetrySession = () => {
    reverifyStartedRef.current = true;
    setReverified(false);
    void Promise.resolve(refetch()).finally(() => setReverified(true));
  };

  const handleSignOut = async () => {
    await signOut();
    queryClient.clear();
    setObservabilityUser(null);
    router.push('/');
  };

  if (decision.action === 'loading' || decision.action === 'reverify') {
    return <AuthLoadingShell />;
  }

  if (decision.action === 'error') {
    return <SessionErrorFallback onRetry={handleRetrySession} />;
  }

  if (decision.action === 'redirect' || !session) {
    return null;
  }

  const userRole = decision.role;
  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(userRole));
  const firstName = session.user.name?.split(' ')[0] ?? 'User';
  const roleLabel = userRole.charAt(0).toUpperCase() + userRole.slice(1);

  return (
    <div className="flex min-h-screen bg-background text-foreground selection:bg-primary-500 selection:text-white">
      <Suspense
        fallback={
          <div className="hidden lg:flex w-72 bg-secondary-950 text-white fixed inset-y-0 left-0 z-30" />
        }
      >
        <Sidebar
          visibleNav={visibleNav}
          pathname={pathname}
          firstName={firstName}
          roleLabel={roleLabel}
          onSignOut={handleSignOut}
        />
      </Suspense>

      <div className="flex-1 lg:ml-72 flex flex-col min-h-screen">
        <Suspense
          fallback={
            <div className="lg:hidden h-16 bg-white/80 border-b border-primary-100 sticky top-0 z-20" />
          }
        >
          <MobileTopbar
            visibleNav={visibleNav}
            pathname={pathname}
            onSignOut={handleSignOut}
          />
        </Suspense>

        <AnimatePresence mode="wait">
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            className="flex-1 p-6 lg:p-12"
          >
            <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden opacity-30">
              <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent-500/10 blur-[120px]" />
              <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary-500/10 blur-[120px]" />
            </div>

            {children}
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  );
}
