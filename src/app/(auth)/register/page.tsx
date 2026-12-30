'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Loader2, AlertCircle } from 'lucide-react';
import { useRegisterForm } from '@/hooks/use-auth-form';
import { useHydrated } from '@/hooks/use-hydrated';
import { useSession } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function RegisterPage() {
  const { isLoading, error, handleSocialAuth } = useRegisterForm();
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
    return null;
  }

  return (
    <div className="w-full">
      <div className="mb-10 text-center">
        <h1 className="mb-2 font-display text-3xl font-bold tracking-tight text-primary-900">
          Create Account
        </h1>
        <p className="text-base text-secondary-600">
          Kelola Contract, Inspection, dan Escrow sewa Anda dari satu akun.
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
          className="h-14 w-full cursor-pointer rounded-xl border border-secondary-300 bg-white text-lg font-medium text-primary-900 shadow-sm transition-all hover:-translate-y-[1px] hover:bg-secondary-50"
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

      <div className="mt-12 text-center text-sm text-secondary-600">
        <p>
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-medium text-accent-700 transition-colors hover:text-accent-800"
          >
            Sign in instead
          </Link>
        </p>
      </div>
    </div>
  );
}
