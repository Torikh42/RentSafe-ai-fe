'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { getApiErrorMessage } from '@/lib/api-error';
import {
  reportError,
  reportedReference,
  shortReference,
  subscribeToReports,
} from '@/lib/observability/error-reporter';

// Self-contained styles so this root boundary renders cleanly even if external CSS fails.
const GLOBAL_ERROR_STYLES = `
*{box-sizing:border-box}
.ge-body{margin:0;min-height:100vh;display:grid;place-items:center;padding:1.5rem;font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;background:#f8fafc;color:#0b2147}
.ge-panel{width:100%;max-width:28rem;border:1px solid #cbd5e1;border-radius:1rem;background:#ffffff;padding:2rem;text-align:center}
.ge-code{margin:0 0 0.75rem;display:inline-flex;align-items:center;justify-content:center;width:3rem;height:3rem;border-radius:0.75rem;background:#fef3c7;color:#92400e;font-weight:700;font-size:1.25rem}
.ge-title{margin:0;font-size:1.25rem;font-weight:700;color:#0b2147}
.ge-msg{margin:0.5rem 0 0;font-size:0.875rem;line-height:1.5;color:#334155}
.ge-ref{margin:0.75rem 0 0;font-size:0.75rem;color:#475569;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.ge-actions{margin-top:1.5rem;display:flex;flex-wrap:wrap;justify-content:center;gap:0.75rem}
.ge-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0.625rem 1.125rem;border-radius:0.75rem;font-size:0.875rem;font-weight:600;text-decoration:none;cursor:pointer;border:1px solid transparent}
.ge-btn-primary{background:#0b2147;color:#ffffff}
.ge-btn-primary:hover{background:#163366}
.ge-btn-secondary{background:#ffffff;color:#0b2147;border-color:#cbd5e1}
.ge-btn-secondary:hover{background:#f1f5f9}
.ge-btn:focus-visible{outline:3px solid #0b2147;outline-offset:2px}
`;

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const message = getApiErrorMessage(error);
  const reference = useSyncExternalStore(
    subscribeToReports,
    () => reportedReference(error),
    () => ''
  );

  useEffect(() => {
    reportError(error, {
      source: 'global-error',
      extra: { digest: error.digest },
    });
  }, [error]);

  const displayRef = shortReference(reference) || error.digest;

  return (
    <html lang="id">
      <head>
        <title>Error | RentSafe AI</title>
        <style>{GLOBAL_ERROR_STYLES}</style>
      </head>
      <body className="ge-body">
        <main className="ge-panel">
          <div className="ge-code" aria-hidden="true">
            !
          </div>
          <h1 className="ge-title">Something went wrong</h1>
          <p className="ge-msg">{message}</p>
          {displayRef && <p className="ge-ref">Reference: {displayRef}</p>}
          <div className="ge-actions">
            <button
              type="button"
              onClick={reset}
              className="ge-btn ge-btn-primary"
            >
              Try again
            </button>
            <a href="/" className="ge-btn ge-btn-secondary">
              Back home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
