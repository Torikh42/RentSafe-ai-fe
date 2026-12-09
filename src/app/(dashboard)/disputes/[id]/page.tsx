'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import {
  useDisputeActions,
  useDisputeDetail,
} from '@/hooks/queries/use-disputes';
import { getApiErrorMessage } from '@/lib/api-error';
import { useSession } from '@/lib/auth-client';
import type { DisputeDetail } from '@/types/dispute';
import {
  DisputeCaseHeader,
  DisputeMediationBanner,
} from '@/components/features/disputes/DisputeCaseHeader';
import { DisputeVerdictCard } from '@/components/features/disputes/DisputeVerdictCard';
import { DisputeThreadPanel } from '@/components/features/disputes/DisputeThreadPanel';
import { DisputeEvidencePanel } from '@/components/features/disputes/DisputeEvidencePanel';
import { AdminResolutionPanel } from '@/components/features/disputes/AdminResolutionPanel';

function computeDisputePermissions(
  dispute: DisputeDetail,
  userId: string,
  userRole: string
) {
  const canParticipate =
    dispute.status === 'open' || dispute.status === 'mediating';
  const isParticipantOrAdmin =
    userId === dispute.contract.tenantId ||
    userId === dispute.contract.landlordId ||
    userRole === 'admin';
  return {
    canParticipate,
    canRequestAiMediation:
      canParticipate && dispute.mediationRound < 2 && isParticipantOrAdmin,
    showAdminPanel: dispute.status === 'escalated' && userRole === 'admin',
  };
}

function DisputeDetailBody({
  dispute,
  currentUserId,
  userRole,
  error,
  mediating,
  onRequestMediation,
  onReload,
  onError,
}: {
  dispute: DisputeDetail;
  currentUserId: string;
  userRole: string;
  error: string | null;
  mediating: boolean;
  onRequestMediation: () => void;
  onReload: () => Promise<void>;
  onError: (msg: string | null) => void;
}) {
  const perms = computeDisputePermissions(dispute, currentUserId, userRole);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <DisputeCaseHeader dispute={dispute} />

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {perms.canRequestAiMediation && (
        <DisputeMediationBanner
          nextRound={dispute.mediationRound + 1}
          mediating={mediating}
          onRequestMediation={onRequestMediation}
        />
      )}

      <DisputeVerdictCard
        dispute={dispute}
        currentUserId={currentUserId}
        onUpdated={onReload}
        onError={onError}
      />

      {perms.showAdminPanel && (
        <AdminResolutionPanel
          dispute={dispute}
          onUpdated={onReload}
          onError={onError}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <DisputeThreadPanel
          dispute={dispute}
          canParticipate={perms.canParticipate}
          onUpdated={onReload}
          onError={onError}
        />
        <DisputeEvidencePanel
          dispute={dispute}
          canParticipate={perms.canParticipate}
          onUpdated={onReload}
          onError={onError}
        />
      </div>
    </div>
  );
}

export default function DisputeDetailPage() {
  const params = useParams();
  const id = String(params.id);
  const { data: session, isPending: sessionPending } = useSession();

  const detailQuery = useDisputeDetail(id, Boolean(session && id));
  const { mediate } = useDisputeActions(id);
  const [actionError, setError] = useState<string | null>(null);

  if (sessionPending || detailQuery.isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  const queryError = detailQuery.error
    ? getApiErrorMessage(detailQuery.error)
    : null;
  const error = actionError ?? queryError;
  const dispute = detailQuery.data ?? null;

  if (!dispute) {
    return (
      <div className="rounded-2xl border border-error-500/30 bg-error-50 p-6 text-center text-error-700 max-w-3xl mx-auto">
        <p className="font-semibold">{error ?? 'Dispute case not found'}</p>
        <Link
          href="/disputes"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Disputes
        </Link>
      </div>
    );
  }

  const reloadDetail = async () => {
    await detailQuery.refetch();
  };

  const handleRequestMediation = async () => {
    try {
      setError(null);
      await mediate.mutateAsync();
    } catch (err: unknown) {
      setError(getApiErrorMessage(err) || 'Failed to generate AI mediation');
    }
  };

  return (
    <DisputeDetailBody
      dispute={dispute}
      currentUserId={session?.user?.id ?? ''}
      userRole={(session?.user as { role?: string })?.role ?? 'tenant'}
      error={error}
      mediating={mediate.isPending}
      onRequestMediation={handleRequestMediation}
      onReload={reloadDetail}
      onError={setError}
    />
  );
}
