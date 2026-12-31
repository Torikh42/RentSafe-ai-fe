import type { UserRole } from '@/lib/auth/access-guard';
import type { OverviewStatsData } from '@/hooks/queries/use-statistics';
import { buildDashboardActionQueue } from '@/lib/dashboard-actions';
import { buildDashboardActivities } from '@/lib/dashboard-activities';
import { buildDashboardMetrics } from '@/lib/dashboard-overview-model';
import { OverviewMetricStrip } from '@/components/dashboard/OverviewMetricStrip';
import { ActionQueueSection } from '@/components/dashboard/ActionQueueSection';
import { LiveActivityLogCard } from '@/components/dashboard/LiveActivityLogCard';

interface OverviewContentProps {
  userRole: UserRole;
  stats: OverviewStatsData;
}

export function OverviewContent({ userRole, stats }: OverviewContentProps) {
  const metrics = buildDashboardMetrics(userRole, stats);
  const actionQueue = buildDashboardActionQueue(userRole, stats);
  const activities = buildDashboardActivities(stats);

  return (
    <div className="space-y-6">
      <OverviewMetricStrip metrics={metrics} />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ActionQueueSection items={actionQueue} />
        </div>

        <div className="lg:col-span-4">
          <LiveActivityLogCard activities={activities} />
        </div>
      </div>
    </div>
  );
}
