import { Banknote, Home, Scale } from 'lucide-react';

interface PropertyItem {
  id: string;
  name: string;
}

interface AIAnalysisSummaryProps {
  score: number;
  strokeDashoffset: number;
  summary: string;
  initialPayment: number;
  property: PropertyItem | null;
}

export function AIAnalysisSummary({
  score,
  strokeDashoffset,
  summary,
  initialPayment,
  property,
}: AIAnalysisSummaryProps) {
  return (
    <section className="relative overflow-hidden rounded-xl border border-secondary-200 bg-white p-6 shadow-md">
      <div className="flex flex-col items-center text-center">
        {/* Fairness Score Gauge */}
        <div className="relative h-32 w-32">
          <svg className="h-full w-full -rotate-90 transform">
            <circle
              className="text-secondary-100"
              cx="64"
              cy="64"
              fill="transparent"
              r="58"
              stroke="currentColor"
              strokeWidth="8"
            />
            <circle
              className="text-accent-500 transition-all duration-1000"
              cx="64"
              cy="64"
              fill="transparent"
              r="58"
              stroke="currentColor"
              strokeDasharray="364.4"
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              strokeWidth="8"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-3xl font-extrabold text-primary-900">
              {score}
            </span>
            <span className="-mt-1 font-mono text-[10px] text-secondary-600">
              / 100
            </span>
          </div>
        </div>
        <span className="mt-3 font-mono text-[11px] font-bold tracking-widest text-accent-700 uppercase">
          Fairness Score
        </span>

        {/* Report Summary */}
        <div className="mt-6 w-full space-y-4 border-t border-secondary-200 pt-6 text-left">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-primary-900">
            <Scale className="h-4 w-4 text-accent-700" aria-hidden="true" />
            Evaluasi Kontrak
          </h2>
          <p className="text-sm leading-relaxed text-secondary-600">
            {summary}
          </p>

          <div className="space-y-2 pt-2">
            <div className="flex items-center gap-2 rounded-lg bg-secondary-50 p-2 text-xs font-semibold text-secondary-700">
              <Banknote
                className="h-4 w-4 text-primary-500"
                aria-hidden="true"
              />
              Pembayaran Awal: Rp {initialPayment.toLocaleString('id-ID')}
            </div>
            {property && (
              <div className="flex items-center gap-2 rounded-lg bg-secondary-50 p-2 text-xs font-semibold text-secondary-700">
                <Home className="h-4 w-4 text-primary-500" aria-hidden="true" />
                Properti: {property.name}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
