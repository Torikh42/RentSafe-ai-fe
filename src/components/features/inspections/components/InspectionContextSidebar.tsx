'use client';

import { FileText, AlertTriangle, AlertCircle, ArrowRight } from 'lucide-react';

interface InspectionContextSidebarProps {
  type: 'pre' | 'post';
  setType: (type: 'pre' | 'post') => void;
  hasBaseline: boolean;
  checkingBaseline?: boolean;
  filesLength: number;
  error: string;
}

export function InspectionContextSidebar({
  type,
  setType,
  hasBaseline,
  checkingBaseline = false,
  filesLength,
  error,
}: InspectionContextSidebarProps) {
  return (
    <div className="bg-surface flex h-fit flex-col gap-6 rounded-2xl border border-border p-6 shadow-sm">
      <div>
        <h3 className="mb-1 text-lg font-semibold text-foreground">
          Inspection Context
        </h3>
        <p className="text-foreground-muted text-xs">
          Define the phase of the rental lifecycle.
        </p>
      </div>

      <div className="space-y-3">
        <label
          htmlFor="check-in-radio"
          aria-label="Check-in"
          className="group flex cursor-pointer items-start gap-4 rounded-xl border border-border p-4 transition-all hover:border-primary-400 has-[:checked]:border-accent-500 has-[:checked]:bg-accent-50/50 dark:has-[:checked]:bg-accent-500/10"
        >
          <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border group-has-[:checked]:border-accent-500">
            <div className="h-2.5 w-2.5 rounded-full bg-accent-500 opacity-0 transition-opacity group-has-[:checked]:opacity-100" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground">Check-in</p>
            <p className="text-foreground-muted mt-1 text-xs leading-relaxed">
              Document the initial state of the property before the tenant
              occupies it.
            </p>
          </div>
          <input
            id="check-in-radio"
            type="radio"
            name="type"
            value="pre"
            checked={type === 'pre'}
            onChange={(e) => setType(e.target.value as 'pre')}
            className="sr-only"
          />
        </label>

        <label
          htmlFor="check-out-radio"
          aria-label="Check-out"
          className={`group flex items-start gap-4 rounded-xl border border-border p-4 transition-all ${
            hasBaseline
              ? 'cursor-pointer hover:border-primary-400 has-[:checked]:border-accent-500 has-[:checked]:bg-accent-50/50 dark:has-[:checked]:bg-accent-500/10'
              : 'bg-surface-hover cursor-not-allowed opacity-60 grayscale'
          }`}
        >
          <div
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border ${hasBaseline ? 'group-has-[:checked]:border-accent-500' : ''}`}
          >
            <div className="h-2.5 w-2.5 rounded-full bg-accent-500 opacity-0 transition-opacity group-has-[:checked]:opacity-100" />
          </div>
          <div className="flex-1">
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              Check-out
              {!checkingBaseline && !hasBaseline && (
                <span className="rounded bg-error-500/10 px-2 py-0.5 text-[9px] font-bold tracking-wider text-error-600 uppercase dark:text-error-400">
                  Locked
                </span>
              )}
            </p>
            <p className="text-foreground-muted mt-1 text-xs leading-relaxed">
              Analyze damages and condition changes when the tenant moves out.
            </p>
          </div>
          <input
            id="check-out-radio"
            type="radio"
            name="type"
            value="post"
            disabled={!hasBaseline}
            checked={type === 'post'}
            onChange={(e) => setType(e.target.value as 'post')}
            className="sr-only"
          />
        </label>
      </div>

      {!checkingBaseline && !hasBaseline && (
        <div className="rounded-xl border border-error-500/10 bg-error-500/5 p-4">
          <div className="flex gap-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-error-600" />
            <p className="text-[11px] leading-relaxed text-error-700 dark:text-error-400">
              Check-out requires a baseline Check-in report. Please perform a
              Check-in first for this property.
            </p>
          </div>
        </div>
      )}

      {hasBaseline && (
        <div className="rounded-xl border border-success-500/10 bg-success-500/5 p-4">
          <div className="flex gap-3">
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-success-600" />
            <div className="space-y-1">
              <p className="text-[11px] font-bold tracking-wider text-success-700 uppercase dark:text-success-400">
                Baseline Found
              </p>
              <p className="text-[11px] leading-relaxed text-success-600 dark:text-success-500">
                System will perform delta analysis against the latest check-in
                to identify new damages.
              </p>
            </div>
          </div>
        </div>
      )}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-error-500/20 bg-error-500/10 p-3 text-error-600 dark:text-error-400">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="text-xs leading-relaxed font-medium">{error}</p>
        </div>
      )}

      <div className="mt-4 border-t border-border pt-6">
        <div className="text-foreground-muted mb-4 flex items-center justify-between text-xs font-medium">
          <span>Images ready: {filesLength}</span>
          {filesLength > 0 && (
            <span className="font-semibold text-accent-700">Ready to scan</span>
          )}
        </div>
        <button
          type="submit"
          disabled={filesLength === 0}
          className="relative flex min-h-11 w-full items-center justify-center overflow-hidden rounded-xl bg-accent-500 py-3.5 text-sm font-semibold text-primary-900 transition-colors hover:bg-accent-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-accent-500"
        >
          <span className="relative z-10 flex items-center gap-2">
            Execute AI Scan{' '}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </button>
      </div>
    </div>
  );
}
