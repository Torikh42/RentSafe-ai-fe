import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface StatItem {
  title: string;
  value: string;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

interface OverviewStatsCardsProps {
  stats: StatItem[];
}

export function OverviewStatsCards({ stats }: OverviewStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((card) => (
        <Card
          key={card.title}
          className="rounded-xl border border-secondary-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex items-start justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-secondary-50">
              {card.icon}
            </div>
            {card.badge && (
              <Badge
                variant="outline"
                className="rounded-full border-accent-200 bg-accent-50 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-accent-700"
              >
                {card.badge}
              </Badge>
            )}
          </div>
          <div className="mt-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-secondary-600">
              {card.title}
            </p>
            <p className="mt-1 truncate font-mono text-xl font-bold tracking-tight text-primary-900">
              {card.value}
            </p>
            <p className="mt-0.5 text-[11px] text-secondary-600">
              {card.label}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
}
