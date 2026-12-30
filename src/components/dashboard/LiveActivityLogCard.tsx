import { Card } from '@/components/ui/card';

interface ActivityItem {
  title: string;
  detail: string;
  time: Date;
  color: string;
}

interface LiveActivityLogCardProps {
  activities: ActivityItem[];
}

export function LiveActivityLogCard({ activities }: LiveActivityLogCardProps) {
  return (
    <Card className="rounded-xl border border-secondary-200 bg-white p-6 shadow-sm">
      <h3 className="mb-6 flex items-center gap-2 text-base font-bold tracking-tight text-primary-900">
        Live Activity Log
      </h3>
      {activities.length === 0 ? (
        <p className="py-6 text-center text-xs text-secondary-600">
          Belum ada aktivitas Booking atau Contract terbaru.
        </p>
      ) : (
        <div className="relative space-y-6 before:absolute before:left-2 before:top-2 before:h-[80%] before:w-0.5 before:bg-secondary-200">
          {activities.map((activity) => (
            <div
              key={`${activity.title}-${activity.time.getTime()}`}
              className="relative flex flex-col gap-0.5 pl-6"
            >
              <span
                aria-hidden="true"
                className={`absolute left-0.5 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white shadow-sm ${activity.color}`}
              />
              <p className="truncate text-xs font-bold leading-tight text-primary-900">
                {activity.title}
              </p>
              <p className="text-[11px] leading-normal text-secondary-600">
                {activity.detail}
              </p>
              <span className="font-mono text-[10px] text-secondary-600">
                {activity.time.toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
