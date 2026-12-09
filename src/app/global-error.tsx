'use client';

import { AlertTriangle, RotateCcw } from 'lucide-react';
import { getApiErrorMessage } from '@/lib/api-error';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const message = getApiErrorMessage(error);

  return (
    <html lang="id">
      <body className="flex min-h-screen items-center justify-center bg-secondary-50 p-6 font-sans text-secondary-900 antialiased">
        <main className="w-full max-w-md rounded-2xl border border-secondary-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-error-50 text-error-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-secondary-900">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm text-secondary-600">{message}</p>
          {error.digest && (
            <p className="mt-2 text-xs text-secondary-400">
              Reference: {error.digest}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
            >
              <RotateCcw className="h-4 w-4" /> Try again
            </button>
            <a
              href="/"
              className="inline-flex items-center rounded-xl border border-secondary-200 bg-white px-4 py-2.5 text-sm font-semibold text-secondary-700 transition-colors hover:bg-secondary-50"
            >
              Back home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
