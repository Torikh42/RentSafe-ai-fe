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
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6">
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

      <div className="text-center mb-12">
        <h1 className="font-display text-4xl font-bold text-primary-900 mb-4">
          Selesaikan Pembayaran Anda
        </h1>
        <p className="text-secondary-600 max-w-2xl mx-auto">
          Dana Anda akan disimpan dengan aman di escrow kami hingga Anda
          mengonfirmasi check-in di properti.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <h2 className="text-lg font-bold text-primary-900 mb-4 border-b border-secondary-100 pb-2">
              Informasi Penyewa
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-secondary-500 uppercase tracking-wide font-semibold mb-1">
                  Nama
                </p>
                <p className="text-secondary-900">{tenantName}</p>
              </div>
              <div>
                <p className="text-xs text-secondary-500 uppercase tracking-wide font-semibold mb-1">
                  Email
                </p>
                <p className="text-secondary-900">{tenantEmail}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <h2 className="text-lg font-bold text-primary-900 mb-4 border-b border-secondary-100 pb-2">
              Detail Properti
            </h2>
            <div>
              <p className="text-xs text-secondary-500 uppercase tracking-wide font-semibold mb-1">
                Properti
              </p>
              <p className="text-secondary-900 font-medium mb-1">
                {property.name}
              </p>
              <p className="text-secondary-600 text-sm">{property.address}</p>
            </div>
          </div>
        </div>

        {/* Right Column: Payment Summary */}
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 sticky top-24">
          <h2 className="text-lg font-bold text-primary-900 mb-6 border-b border-secondary-100 pb-2">
            Ringkasan Pembayaran
          </h2>

          <div className="space-y-4 mb-6 text-sm">
            <div className="flex justify-between items-center text-secondary-700">
              <span>Deposit Keamanan</span>
              <span className="font-mono">
                Rp {contract.depositAmount.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex justify-between items-center text-secondary-700">
              <span>Sewa Bulan Pertama</span>
              <span className="font-mono">
                Rp {contract.monthlyRent.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex justify-between items-center text-secondary-700">
              <span>Biaya Admin</span>
              <span className="font-mono">Rp 0</span>
            </div>
          </div>

          <div className="border-t border-secondary-200 pt-4 mb-8">
            <div className="flex justify-between items-center">
              <span className="font-bold text-primary-900">
                Total Pembayaran
              </span>
              <span className="font-mono font-bold text-lg text-primary-900">
                Rp {totalAmount.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-error-50 text-error-700 text-sm rounded-lg border border-error-200">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handlePayment}
            disabled={loading}
            className="w-full min-h-11 bg-accent-500 hover:bg-accent-400 text-primary-900 font-bold py-4 px-6 rounded-xl shadow-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-primary-900 border-t-transparent rounded-full animate-spin motion-reduce:animate-none" />
            ) : (
              <>
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                Bayar dengan Midtrans
              </>
            )}
          </button>

          <p className="text-xs text-center text-secondary-500 mt-4">
            Pembayaran diproses dengan aman oleh Midtrans
          </p>
        </div>
      </div>
    </div>
  );
}
