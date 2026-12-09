import { CheckCircle2, Loader2, XCircle } from 'lucide-react';

interface VerdictDecisionActionsProps {
  mediationRound: number;
  acceptedByTenant: boolean;
  acceptedByLandlord: boolean;
  canRespond: boolean;
  waitingOtherParty: boolean;
  confirmAction: 'accept' | 'reject' | null;
  submitting: boolean;
  onSelectAction: (action: 'accept' | 'reject' | null) => void;
  onConfirmDecision: (decision: 'accept' | 'reject') => void;
}

export function VerdictDecisionActions({
  mediationRound,
  acceptedByTenant,
  acceptedByLandlord,
  canRespond,
  waitingOtherParty,
  confirmAction,
  submitting,
  onSelectAction,
  onConfirmDecision,
}: VerdictDecisionActionsProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-secondary-100 text-xs">
        <span
          className={`rounded-full px-2.5 py-1 font-semibold ${
            acceptedByTenant
              ? 'bg-success-50 text-success-700'
              : 'bg-secondary-100 text-secondary-600'
          }`}
        >
          Tenant: {acceptedByTenant ? 'Accepted' : 'Pending response'}
        </span>
        <span
          className={`rounded-full px-2.5 py-1 font-semibold ${
            acceptedByLandlord
              ? 'bg-success-50 text-success-700'
              : 'bg-secondary-100 text-secondary-600'
          }`}
        >
          Landlord: {acceptedByLandlord ? 'Accepted' : 'Pending response'}
        </span>
      </div>

      {waitingOtherParty && (
        <p className="text-sm text-primary-700 font-medium">
          You accepted this verdict. Waiting for the other party to respond.
        </p>
      )}

      {canRespond && !confirmAction && (
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => onSelectAction('accept')}
            disabled={submitting}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" /> Accept Verdict
          </button>
          <button
            type="button"
            onClick={() => onSelectAction('reject')}
            disabled={submitting}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-error-500/30 bg-error-50 px-4 py-2.5 text-sm font-semibold text-error-700 hover:bg-error-500/10 disabled:opacity-60"
          >
            <XCircle className="h-4 w-4" />
            {mediationRound < 2
              ? 'Reject & Continue to Round 2'
              : 'Reject & Escalate to Admin'}
          </button>
        </div>
      )}

      {canRespond && confirmAction && (
        <div className="rounded-xl border border-secondary-200 bg-secondary-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm font-medium text-secondary-900">
            {confirmAction === 'accept'
              ? 'Confirm accepting this verdict? Once both parties accept, escrow settles immediately.'
              : mediationRound < 2
                ? 'Confirm rejecting Round 1 verdict and reopening Round 2 mediation?'
                : 'Confirm rejecting the final AI round and escalating this dispute to an Admin?'}
          </p>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onConfirmDecision(confirmAction)}
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-secondary-900 px-4 py-2 text-sm font-semibold text-white hover:bg-secondary-800 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirm
            </button>
            <button
              type="button"
              onClick={() => onSelectAction(null)}
              disabled={submitting}
              className="cursor-pointer rounded-lg border border-secondary-200 bg-white px-4 py-2 text-sm font-medium text-secondary-700 hover:bg-secondary-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
}
