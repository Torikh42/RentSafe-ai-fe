'use client';

import Link from 'next/link';
import { useEffect, useSyncExternalStore } from 'react';
import { AlertCircle, ArrowLeft, RotateCcw } from 'lucide-react';
import { getApiErrorCode, getApiErrorMessage } from '@/lib/api-error';
import {
  reportError,
  reportedReference,
  shortReference,
  subscribeToReports,
} from '@/lib/observability/error-reporter';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const message = getApiErrorMessage(error);
  const code = getApiErrorCode(error);
  const reference = useSyncExternalStore(
    subscribeToReports,
    () => reportedReference(error),
    () => ''
  );

  useEffect(() => {
    reportError(error, {
      source: 'dashboard-error',
      extra: { digest: error.digest },
    });
  }, [error]);

  const refLabel = shortReference(reference) || error.digest;

  return (
    <div className="mx-auto mt-10 max-w-lg rounded-2xl border border-error-500/30 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-error-50 text-error-600">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold text-secondary-900">
        Unable to load dashboard view
      </h2>
      <p className="mt-2 text-sm text-secondary-600">{message}</p>
      {(refLabel || code) && (
        <p className="mt-2 font-mono text-xs text-secondary-600">
          {refLabel ? `Reference: ${refLabel}` : `Code: ${code}`}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-primary-900 rounded-xl transition-colors cursor-pointer hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-900"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Retry
        </button>
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center gap-2 px-4 py-2.5 text-sm font-semibold text-secondary-700 bg-white border border-secondary-200 rounded-xl transition-colors hover:bg-secondary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
