'use client';

import { useState } from 'react';
import { ExternalLink, FileCheck2, Loader2, Upload } from 'lucide-react';
import { useDisputeActions } from '@/hooks/queries/use-disputes';
import { getApiErrorMessage } from '@/lib/api-error';
import { DisputeDetail } from '@/types/dispute';
import { formatDateTime, resolvePartyLabel } from './dispute-helpers';

interface DisputeEvidencePanelProps {
  dispute: DisputeDetail;
  canParticipate: boolean;
  onUpdated: () => Promise<void>;
  onError: (msg: string | null) => void;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;

export function DisputeEvidencePanel({
  dispute,
  canParticipate,
  onUpdated,
  onError,
}: DisputeEvidencePanelProps) {
  const { uploadEvidence } = useDisputeActions(dispute.id);
  const [file, setFile] = useState<File | null>(null);
  const [evidenceType, setEvidenceType] = useState<'photo' | 'document'>(
    'photo'
  );
  const [description, setDescription] = useState('');
  const submitting = uploadEvidence.isPending;

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      onError('Select an evidence file before uploading.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      onError('Evidence file must be 5MB or smaller.');
      return;
    }
    try {
      onError(null);
      await uploadEvidence.mutateAsync({
        file,
        evidenceType,
        ...(description.trim() ? { description: description.trim() } : {}),
      });
      setFile(null);
      setDescription('');
      await onUpdated();
    } catch (err: unknown) {
      onError(getApiErrorMessage(err) || 'Failed to upload evidence');
    }
  };

  return (
    <section className="rounded-2xl border border-secondary-100 bg-white p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <FileCheck2 className="h-5 w-5 text-primary-600" />
        <h2 className="text-lg font-bold text-secondary-900">
          Evidence Files ({dispute.evidence.length})
        </h2>
      </div>

      {dispute.evidence.length === 0 ? (
        <p className="rounded-xl bg-secondary-50 p-4 text-sm text-secondary-500">
          No evidence files uploaded yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {dispute.evidence.map((item) => {
            const roleLabel = resolvePartyLabel(
              item.submittedBy,
              dispute.contract.tenantId,
              dispute.contract.landlordId
            );
            return (
              <li
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl border border-secondary-100 bg-secondary-50 p-4 text-sm"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-full bg-primary-50 px-2 py-0.5 font-semibold text-primary-700 capitalize">
                      {item.evidenceType}
                    </span>
                    <span className="font-semibold text-secondary-800">
                      {roleLabel}
                    </span>
                    <span className="text-secondary-500">
                      Round {item.round} · {formatDateTime(item.createdAt)}
                    </span>
                  </div>
                  <p className="text-secondary-700">
                    {item.description || 'Supporting dispute evidence'}
                  </p>
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:underline shrink-0"
                >
                  Open File <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
            );
          })}
        </ul>
      )}

      {canParticipate && (
        <form
          onSubmit={handleUpload}
          className="rounded-xl border border-secondary-200 bg-secondary-50 p-4 space-y-3"
        >
          <p className="text-sm font-semibold text-secondary-900">
            Upload Evidence (max 5MB)
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              aria-label="Evidence type"
              value={evidenceType}
              onChange={(e) =>
                setEvidenceType(e.target.value as 'photo' | 'document')
              }
              className="rounded-xl border border-secondary-200 bg-white px-3 py-2 text-sm text-secondary-900"
            >
              <option value="photo">Photo</option>
              <option value="document">Document (PDF / Receipt)</option>
            </select>
            <input
              aria-label="Evidence file"
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="rounded-xl border border-secondary-200 bg-white px-3 py-1.5 text-sm text-secondary-700"
              required
            />
          </div>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief note describing this photo or receipt"
            className="w-full rounded-xl border border-secondary-200 bg-white px-3 py-2 text-sm text-secondary-900"
          />
          <button
            type="submit"
            disabled={submitting || !file}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-secondary-900 px-4 py-2 text-sm font-semibold text-white hover:bg-secondary-800 disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            Upload Evidence
          </button>
        </form>
      )}
    </section>
  );
}
