'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Loader2, AlertCircle } from 'lucide-react';
import { useLoginForm } from '@/hooks/use-auth-form';
import { useHydrated } from '@/hooks/use-hydrated';
import { useSession } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

/**
 * Login page — /login
 * Layout (split screen) is handled by src/app/(auth)/layout.tsx
 */
export default function LoginPage() {
  const { isLoading, error, handleSocialAuth } = useLoginForm();
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const mounted = useHydrated();

  useEffect(() => {
    if (mounted && !isPending && session) {
      router.push('/dashboard');
    }
  }, [session, isPending, mounted, router]);

  if (!mounted || isPending) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (session) {
    return null; // or a brief loading/redirecting message
  }

  return (
    <div className="w-full">
      <div className="text-center mb-10">
        <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal-ink mb-2">
          Welcome Back
        </h1>
        <p className="text-slate-tech text-base">
          Securely access your rental dashboard
        </p>
      </div>

      <div className="grid gap-6">
        {/* Error Banner */}
        {error && (
          <div
            role="alert"
            className="flex animate-slide-up items-center gap-2 rounded-lg border border-error-200 bg-error-50/60 px-3 py-2.5 text-sm font-medium text-error-600 dark:border-error-700/30 dark:bg-error-950/30 dark:text-error-400"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <Button
          type="button"
          onClick={() => handleSocialAuth('google')}
          disabled={isLoading}
          className="h-14 w-full cursor-pointer bg-pure-surface border border-outline-variant hover:bg-surface-container-low text-charcoal-ink font-medium text-lg rounded-xl shadow-sm transition-all hover:-translate-y-[1px]"
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            <Image
              src="/icons/google.svg"
              alt=""
              width={24}
              height={24}
              className="mr-3 h-6 w-6"
            />
          )}
          Continue with Google
        </Button>
      </div>

      <div className="mt-12 text-center text-sm text-slate-tech">
        <p>
          Don&apos;t have an account?{' '}
          <Link
            href="/register"
            className="font-medium text-accent-500 hover:text-info-500 transition-colors"
          >
            Create one now
          </Link>
        </p>
      </div>
    </div>
  );
}
