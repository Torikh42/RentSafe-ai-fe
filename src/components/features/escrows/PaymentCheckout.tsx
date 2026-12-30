'use client';

import { useState } from 'react';
import { CreditCard } from 'lucide-react';
import { env } from '@/env';
import { useInitiateEscrowPayment } from '@/hooks/queries/use-payments';
import { getApiErrorMessage } from '@/lib/api-error';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import type { Contract } from '@/types/contract';

// Snap.js interface
declare global {
  interface Window {
    snap: {
      pay: (
        token: string,
        options?: {
          onSuccess?: (result: unknown) => void;
          onPending?: (result: unknown) => void;
          onError?: (result: unknown) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

interface PaymentCheckoutProps {
  contract: Contract;
  property: { id: string; name: string; address: string };
  tenantName: string;
  tenantEmail: string;
}

export function PaymentCheckout({
  contract,
  property,
  tenantName,
  tenantEmail,
}: PaymentCheckoutProps) {
  const router = useRouter();
  const initiatePayment = useInitiateEscrowPayment();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const totalAmount = contract.depositAmount + contract.monthlyRent;

  const handlePayment = async () => {
    setLoading(true);
    setError('');
    try {
      const { token } = await initiatePayment.mutateAsync(contract.id);

      window.snap.pay(token, {
        onSuccess: function () {
          setTimeout(() => {
            router.push(`/contracts/${contract.id}`);
            router.refresh();
          }, 2000);
        },
        onPending: function () {
          router.push(`/contracts/${contract.id}`);
        },
        onError: function () {
          setError('Terjadi kesalahan pada pembayaran.');
        },
        onClose: function () {
          setLoading(false);
        },
      });
    } catch (err: unknown) {
      setError(getApiErrorMessage(err) || 'Gagal memulai pembayaran.');
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Load Snap.js */}
      <Script
        src={
          env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION
            ? 'https://app.midtrans.com/snap/snap.js'
            : 'https://app.sandbox.midtrans.com/snap/snap.js'
        }
        data-client-key={env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
        strategy="lazyOnload"
      />

      <div className="mb-12 text-center">
        <h1 className="mb-4 font-display text-4xl font-bold text-primary-900">
          Selesaikan Pembayaran Anda
        </h1>
        <p className="mx-auto max-w-2xl text-secondary-600">
          Dana Anda akan disimpan dengan aman di escrow kami hingga Anda
          mengonfirmasi check-in di properti.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        {/* Left Column: Details */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-secondary-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 border-b border-secondary-100 pb-2 text-lg font-bold text-primary-900">
              Informasi Penyewa
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="mb-1 text-xs font-semibold tracking-wide text-secondary-500 uppercase">
                  Nama
                </p>
                <p className="text-secondary-900">{tenantName}</p>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold tracking-wide text-secondary-500 uppercase">
                  Email
                </p>
                <p className="text-secondary-900">{tenantEmail}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-secondary-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 border-b border-secondary-100 pb-2 text-lg font-bold text-primary-900">
              Detail Properti
            </h2>
            <div>
              <p className="mb-1 text-xs font-semibold tracking-wide text-secondary-500 uppercase">
                Properti
              </p>
              <p className="mb-1 font-medium text-secondary-900">
                {property.name}
              </p>
              <p className="text-sm text-secondary-600">{property.address}</p>
            </div>
          </div>
        </div>

        {/* Right Column: Payment Summary */}
        <div className="sticky top-24 rounded-xl border border-secondary-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 border-b border-secondary-100 pb-2 text-lg font-bold text-primary-900">
            Ringkasan Pembayaran
          </h2>

          <div className="mb-6 space-y-4 text-sm">
            <div className="flex items-center justify-between text-secondary-700">
              <span>Deposit Keamanan</span>
              <span className="font-mono">
                Rp {contract.depositAmount.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex items-center justify-between text-secondary-700">
              <span>Sewa Bulan Pertama</span>
              <span className="font-mono">
                Rp {contract.monthlyRent.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex items-center justify-between text-secondary-700">
              <span>Biaya Admin</span>
              <span className="font-mono">Rp 0</span>
            </div>
          </div>

          <div className="mb-8 border-t border-secondary-200 pt-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-primary-900">
                Total Pembayaran
              </span>
              <span className="font-mono text-lg font-bold text-primary-900">
                Rp {totalAmount.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-error-200 bg-error-50 p-3 text-sm text-error-700">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handlePayment}
            disabled={loading}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent-500 px-6 py-4 font-bold text-primary-900 shadow-md transition-colors hover:bg-accent-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-900 border-t-transparent motion-reduce:animate-none" />
            ) : (
              <>
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                Bayar dengan Midtrans
              </>
            )}
          </button>

          <p className="mt-4 text-center text-xs text-secondary-500">
            Pembayaran diproses dengan aman oleh Midtrans
          </p>
        </div>
      </div>
    </div>
  );
}
