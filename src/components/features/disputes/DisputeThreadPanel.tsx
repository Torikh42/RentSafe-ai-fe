'use client';

import { useState } from 'react';
import { Loader2, MessageSquare, Send } from 'lucide-react';
import { useDisputeActions } from '@/hooks/queries/use-disputes';
import { getApiErrorMessage } from '@/lib/api-error';
import { DisputeDetail } from '@/types/dispute';
import { formatDateTime, resolvePartyLabel } from './dispute-helpers';

interface DisputeThreadPanelProps {
  dispute: DisputeDetail;
  canParticipate: boolean;
  onUpdated: () => Promise<void>;
  onError: (msg: string | null) => void;
}

export function DisputeThreadPanel({
  dispute,
  canParticipate,
  onUpdated,
  onError,
}: DisputeThreadPanelProps) {
  const { postMessage } = useDisputeActions(dispute.id);
  const [draft, setDraft] = useState('');
  const submitting = postMessage.isPending;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    try {
      onError(null);
      await postMessage.mutateAsync(draft.trim());
      setDraft('');
      await onUpdated();
    } catch (err: unknown) {
      onError(getApiErrorMessage(err) || 'Failed to send message');
    }
  };

  return (
    <section className="rounded-2xl border border-secondary-100 bg-white p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-primary-600" />
        <h2 className="text-lg font-bold text-secondary-900">
          Mediation Thread ({dispute.messages.length})
        </h2>
      </div>

      {dispute.messages.length === 0 ? (
        <p className="rounded-xl bg-secondary-50 p-4 text-sm text-secondary-500">
          No messages yet. Share context clearly to assist AI mediation.
        </p>
      ) : (
        <ul className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {dispute.messages.map((msg) => {
            const roleLabel = resolvePartyLabel(
              msg.userId,
              dispute.contract.tenantId,
              dispute.contract.landlordId
            );
            return (
              <li
                key={msg.id}
                className="rounded-xl border border-secondary-100 bg-secondary-50 p-4 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-secondary-900">
                    {roleLabel}
                  </span>
                  <span className="text-secondary-500">
                    Round {msg.round} · {formatDateTime(msg.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-secondary-800 whitespace-pre-line">
                  {msg.message}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      {canParticipate && (
        <form onSubmit={handleSend} className="space-y-3 pt-2">
          <label
            htmlFor="dispute-message"
            className="block text-sm font-semibold text-secondary-700"
          >
            Add Message
          </label>
          <textarea
            id="dispute-message"
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write your statement or response for this mediation round..."
            className="w-full rounded-xl border border-secondary-200 px-3 py-2 text-sm text-secondary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            required
          />
          <button
            type="submit"
            disabled={submitting || !draft.trim()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Post Message
          </button>
        </form>
      )}
    </section>
  );
}
