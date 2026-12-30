'use client';

import Link from 'next/link';
import { useEffect, useSyncExternalStore } from 'react';
import { AlertCircle, ArrowLeft, RotateCcw } from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { getApiErrorCode, getApiErrorMessage } from '@/lib/api-error';
import {
  reportError,
  reportedReference,
  shortReference,
  subscribeToReports,
} from '@/lib/observability/error-reporter';

export default function PropertiesError({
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
      source: 'properties-error',
      extra: { digest: error.digest },
    });
  }, [error]);

  const refLabel = shortReference(reference) || error.digest;

  return (
    <div className="flex min-h-screen flex-col bg-secondary-50 font-sans text-primary-900 antialiased">
      <Navbar />
      <main className="flex flex-grow items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg rounded-2xl border border-error-500/30 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-error-50 text-error-600">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-secondary-900">
            Gagal memuat halaman properti
          </h1>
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
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-primary-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-900"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Coba Lagi
            </button>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-secondary-200 bg-white px-4 py-2.5 text-sm font-semibold text-secondary-700 transition-colors hover:bg-secondary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-900"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali ke
              Beranda
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
