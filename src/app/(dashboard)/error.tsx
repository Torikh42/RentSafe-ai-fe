'use client';

import Link from 'next/link';
import { AlertCircle, ArrowLeft, RotateCcw } from 'lucide-react';
import { getApiErrorCode, getApiErrorMessage } from '@/lib/api-error';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const message = getApiErrorMessage(error);
  const code = getApiErrorCode(error);

  return (
    <div className="mx-auto mt-10 max-w-lg rounded-2xl border border-error-500/30 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-error-50 text-error-600">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h2 className="text-xl font-bold text-secondary-900">
        Unable to load dashboard view
      </h2>
      <p className="mt-2 text-sm text-secondary-600">{message}</p>
      {(code || error.digest) && (
        <p className="mt-2 text-xs text-secondary-400">
          {code ? `Code: ${code}` : `Reference: ${error.digest}`}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
        >
          <RotateCcw className="h-4 w-4" /> Retry
        </button>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl border border-secondary-200 bg-white px-4 py-2.5 text-sm font-semibold text-secondary-700 transition-colors hover:bg-secondary-50"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
