'use client';

import Link from 'next/link';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface SessionErrorFallbackProps {
  onRetry: () => void;
}

export function SessionErrorFallback({ onRetry }: SessionErrorFallbackProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary-50 p-6">
      <div
        role="alert"
        className="w-full max-w-md rounded-2xl border border-error-500/30 bg-white p-8 text-center shadow-sm"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-error-50 text-error-600">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-secondary-900">
          Unable to verify session
        </h1>
        <p className="mt-2 text-sm text-secondary-600">
          We could not reach the authentication server. Check your connection
          and try again.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-primary-900 rounded-xl transition-colors cursor-pointer hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-900"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Retry
          </button>
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center px-4 py-2.5 text-sm font-semibold text-secondary-700 bg-white border border-secondary-200 rounded-xl transition-colors hover:bg-secondary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-900"
          >
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
