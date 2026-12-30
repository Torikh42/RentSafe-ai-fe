import { FileText } from 'lucide-react';

interface ContractPaperViewerProps {
  statusLabel: string;
  contractText: string | null | undefined;
}

export function ContractPaperViewer({
  statusLabel,
  contractText,
}: ContractPaperViewerProps) {
  return (
    <section className="relative flex min-h-[600px] flex-col overflow-hidden rounded-xl border border-secondary-300 bg-white shadow-lg">
      {/* Paper Header */}
      <div className="flex items-center justify-between border-b border-secondary-200 bg-secondary-50 px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-accent-500 text-accent-500"></span>
          <span className="font-mono text-[11px] font-bold text-secondary-600 uppercase">
            {statusLabel}
          </span>
        </div>
        <div className="rounded-full bg-primary-900 px-3 py-1 font-mono text-[9px] font-bold tracking-wider text-white uppercase">
          KUHPerdata Compliant
        </div>
      </div>

      {/* Contract Content */}
      <div className="relative max-h-[600px] overflow-y-auto bg-white p-8 font-mono text-xs leading-[1.8] text-primary-900 md:p-12">
        {/* secured watermark background */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.02] select-none">
          <span className="-rotate-45 text-7xl font-bold">
            RENTSAFE AI SECURED
          </span>
        </div>

        {contractText ? (
          <div className="relative z-10 space-y-6 whitespace-pre-line">
            {contractText}
          </div>
        ) : (
          <div className="flex h-64 flex-col items-center justify-center font-sans text-secondary-600">
            <FileText className="h-6 w-6" aria-hidden="true" />
            <span className="mt-2 text-sm">
              Dokumen kontrak sewa sedang diproses oleh AI...
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
