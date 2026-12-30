import { FormEvent } from 'react';
import { ArrowRight, Scale, ShieldCheck } from 'lucide-react';

interface BookingFormProps {
  startDate: string;
  setStartDate: (date: string) => void;
  endDate: string;
  setEndDate: (date: string) => void;
  errorMessage: string;
  successMessage: string;
  isSubmitting: boolean;
  monthlyRent: number;
  securityDeposit: number;
  totalInitialPayment: number;
  onSubmit: (e: FormEvent) => void;
}

export function BookingForm({
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  errorMessage,
  successMessage,
  isSubmitting,
  monthlyRent,
  securityDeposit,
  totalInitialPayment,
  onSubmit,
}: BookingFormProps) {
  return (
    <section className="relative z-10 mx-auto -mt-8 max-w-xl px-4 pb-24">
      <form
        onSubmit={onSubmit}
        className="mb-6 rounded-xl border border-secondary-200 bg-white p-6 shadow-xl"
      >
        <div className="mb-6">
          <h3 className="mb-2 font-display text-xl font-bold text-primary-900">
            Informasi Sewa
          </h3>
          <p className="mb-6 text-sm text-secondary-500">
            Silakan pilih durasi sewa Anda. Kontrak sewa dan verifikasi
            background akan diproses secara otomatis oleh RentSafe AI.
          </p>

          {errorMessage && (
            <div className="mb-4 rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="mb-4 rounded-lg border border-success-200 bg-success-50 px-4 py-3 text-sm text-success-700">
              {successMessage}
            </div>
          )}

          {/* Date Selection */}
          <div className="mb-6 grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="startDate"
                className="block font-mono text-[11px] font-semibold text-secondary-600 uppercase"
              >
                Tanggal Mulai
              </label>
              <input
                id="startDate"
                className="h-12 w-full rounded-lg border border-secondary-300 bg-secondary-50 px-4 font-mono text-sm text-primary-900 transition-colors focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1 focus-visible:outline-none"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label
                htmlFor="endDate"
                className="block font-mono text-[11px] font-semibold text-secondary-600 uppercase"
              >
                Tanggal Berakhir
              </label>
              <input
                id="endDate"
                className="h-12 w-full rounded-lg border border-secondary-300 bg-secondary-50 px-4 font-mono text-sm text-primary-900 transition-colors focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1 focus-visible:outline-none"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Financial Breakdown */}
          <div className="space-y-3 rounded-lg border border-secondary-200 bg-secondary-50 p-4">
            <div className="flex items-center justify-between">
              <span className="font-sans text-sm text-secondary-600">
                Sewa Bulanan
              </span>
              <span className="font-mono text-sm font-bold text-primary-900">
                Rp {monthlyRent.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-sans text-sm text-secondary-600">
                Deposit Keamanan
              </span>
              <span className="font-mono text-sm font-bold text-primary-900">
                Rp {securityDeposit.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-secondary-200 pt-3">
              <span className="font-sans text-sm font-bold text-primary-900">
                Total Pembayaran Awal
              </span>
              <span className="font-mono text-lg font-extrabold text-accent-700">
                Rp {totalInitialPayment.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
        </div>

        {/* Policy Badges */}
        <div className="mb-6 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-accent-200 bg-accent-50 p-3">
            <Scale
              className="h-5 w-5 shrink-0 text-accent-700"
              aria-hidden="true"
            />
            <span className="text-[11px] leading-tight font-bold text-accent-800">
              Kontrak KUHPerdata
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-primary-100 bg-primary-50 p-3">
            <ShieldCheck
              className="h-5 w-5 shrink-0 text-primary-500"
              aria-hidden="true"
            />
            <span className="text-[11px] leading-tight font-bold text-primary-700">
              Escrow Midtrans
            </span>
          </div>
        </div>

        <p className="mb-6 px-2 text-center font-sans text-xs text-secondary-600">
          Dengan menekan tombol di bawah, permohonan Booking Anda akan
          diteruskan ke Landlord untuk ditinjau.
        </p>

        {/* Primary CTA */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-accent-500 text-base font-bold text-primary-900 shadow-sm transition-colors hover:bg-accent-400 disabled:bg-secondary-300"
        >
          {isSubmitting ? 'Mengirim permohonan...' : 'Kirim Permohonan Sewa'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
