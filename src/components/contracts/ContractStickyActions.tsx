import Link from 'next/link';
import { CreditCard, FileText, PenLine } from 'lucide-react';

interface ContractStickyActionsProps {
  status: string;
  signedByTenant: boolean;
  signedByLandlord: boolean;
  isUserLandlord: boolean;
  hasContractText: boolean;
  canUserSign: boolean;
  hasUserSigned: boolean;
  actionLoading: boolean;
  contractId: string;
  onGenerate: () => Promise<void>;
  onSign: () => Promise<void>;
}

export function ContractStickyActions({
  status,
  signedByTenant,
  signedByLandlord,
  isUserLandlord,
  hasContractText,
  canUserSign,
  hasUserSigned,
  actionLoading,
  contractId,
  onGenerate,
  onSign,
}: ContractStickyActionsProps) {
  return (
    <footer className="fixed right-0 bottom-0 left-0 z-40 border-t border-secondary-200 bg-white px-6 py-4 shadow-lg lg:left-72">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-3">
          <div
            className={`h-3 w-3 rounded-full ${status === 'active' ? 'bg-success-500' : 'bg-accent-500'}`}
          />
          <div className="text-sm">
            {status === 'active' ? (
              <span className="font-sans font-bold text-success-700">
                Kontrak Aktif &amp; Telah Ditandatangani
              </span>
            ) : status === 'pending_payment' ? (
              <span className="font-sans font-bold text-accent-700">
                Menunggu Pembayaran
              </span>
            ) : (
              <span className="font-sans text-secondary-600">
                Status Tanda Tangan:{' '}
                {signedByTenant ? 'Penyewa selesai' : 'Penyewa belum'} |{' '}
                {signedByLandlord ? 'Pemilik selesai' : 'Pemilik belum'}
              </span>
            )}
          </div>
        </div>

        <div className="flex w-full gap-3 sm:w-auto">
          {isUserLandlord && !hasContractText && (
            <button
              type="button"
              onClick={onGenerate}
              disabled={actionLoading}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary-500 px-8 py-3.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-primary-600 disabled:opacity-50 sm:w-auto"
            >
              {actionLoading ? (
                'Menghasilkan...'
              ) : (
                <>
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  Buat Draft Kontrak
                </>
              )}
            </button>
          )}

          {canUserSign ? (
            <button
              type="button"
              onClick={onSign}
              disabled={actionLoading}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent-500 px-8 py-3.5 text-sm font-bold text-primary-900 shadow-md transition-colors hover:bg-accent-400 disabled:opacity-50 sm:w-auto"
            >
              {actionLoading ? (
                'Memproses...'
              ) : (
                <>
                  <PenLine className="h-4 w-4" aria-hidden="true" />
                  Tandatangani Kontrak
                </>
              )}
            </button>
          ) : status === 'pending_payment' && !isUserLandlord ? (
            <Link
              href={`/contracts/${contractId}/pay`}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary-500 px-8 py-3.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-primary-600 sm:w-auto"
            >
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              Bayar Sekarang
            </Link>
          ) : hasUserSigned ? (
            <div className="rounded-xl bg-secondary-100 px-6 py-3 text-sm font-bold text-secondary-700">
              Telah Anda Tandatangani
            </div>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
