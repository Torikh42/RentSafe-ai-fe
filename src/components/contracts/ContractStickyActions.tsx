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
    <footer className="fixed bottom-0 left-0 right-0 lg:left-72 z-40 bg-white border-t border-secondary-200 px-6 py-4 shadow-lg">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-3 h-3 rounded-full ${status === 'active' ? 'bg-success-500' : 'bg-accent-500'}`}
          />
          <div className="text-sm">
            {status === 'active' ? (
              <span className="font-sans text-success-700 font-bold">
                Kontrak Aktif &amp; Telah Ditandatangani
              </span>
            ) : status === 'pending_payment' ? (
              <span className="font-sans text-accent-700 font-bold">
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

        <div className="flex gap-3 w-full sm:w-auto">
          {isUserLandlord && !hasContractText && (
            <button
              type="button"
              onClick={onGenerate}
              disabled={actionLoading}
              className="w-full sm:w-auto min-h-11 px-8 py-3.5 bg-primary-500 text-white rounded-xl font-bold text-sm shadow-md hover:bg-primary-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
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
              className="w-full sm:w-auto min-h-11 px-8 py-3.5 bg-accent-500 text-primary-900 rounded-xl font-bold text-sm shadow-md hover:bg-accent-400 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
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
              className="w-full sm:w-auto min-h-11 px-8 py-3.5 bg-primary-500 text-white rounded-xl font-bold text-sm shadow-md hover:bg-primary-600 transition-colors flex items-center justify-center gap-2"
            >
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              Bayar Sekarang
            </Link>
          ) : hasUserSigned ? (
            <div className="px-6 py-3 bg-secondary-100 text-secondary-700 font-bold text-sm rounded-xl">
              Telah Anda Tandatangani
            </div>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
