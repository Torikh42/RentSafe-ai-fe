import type { DashboardActivityItem } from '@/lib/dashboard-overview-model';

interface LiveActivityLogCardProps {
  activities: readonly DashboardActivityItem[];
}

const TONE_DOT_CLASS: Record<DashboardActivityItem['tone'], string> = {
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  neutral: 'bg-secondary-400',
};

export function LiveActivityLogCard({ activities }: LiveActivityLogCardProps) {
  return (
    <section
      aria-labelledby="recent-activity-heading"
      className="rounded-xl border border-secondary-200 bg-white"
    >
      <div className="border-b border-secondary-200 px-6 py-4">
        <h2
          id="recent-activity-heading"
          className="text-base font-semibold text-primary-900"
        >
          Aktivitas Terbaru
        </h2>
      </div>

      {activities.length === 0 ? (
        <p className="px-6 py-10 text-sm text-secondary-600">
          Belum ada aktivitas Booking atau Contract terbaru.
        </p>
      ) : (
        <ul className="divide-y divide-secondary-100">
          {activities.map((activity) => (
            <li key={activity.id} className="flex gap-3 px-6 py-4">
              <span
                aria-hidden="true"
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${TONE_DOT_CLASS[activity.tone]}`}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-primary-900">
                  {activity.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-secondary-600">
                  {activity.detail}
                </p>
                <p className="mt-1 font-mono text-xs text-secondary-600 tabular-nums">
                  {activity.formattedTime}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
