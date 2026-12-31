import type { DashboardMetricItem } from '@/lib/dashboard-overview-model';

interface OverviewMetricStripProps {
  metrics: readonly DashboardMetricItem[];
}

function getMetricCellBorderClass(index: number): string {
  const classes: string[] = [];
  if (index > 0) classes.push('border-t border-secondary-200');
  if (index < 2) classes.push('sm:border-t-0');
  if (index % 2 === 1) classes.push('sm:border-l sm:border-secondary-200');
  if (index > 0)
    classes.push('lg:border-t-0 lg:border-l lg:border-secondary-200');
  return classes.join(' ');
}

export function OverviewMetricStrip({ metrics }: OverviewMetricStripProps) {
  return (
    <section
      aria-label="Ringkasan angka"
      className="overflow-hidden rounded-xl border border-secondary-200 bg-white"
    >
      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric, index) => (
          <div
            key={metric.id}
            className={`p-5 ${getMetricCellBorderClass(index)}`}
          >
            <dt className="text-xs font-medium text-secondary-600">
              {metric.label}
            </dt>
            <dd
              className={`mt-2 truncate text-xl font-semibold tracking-tight tabular-nums ${
                metric.isCurrency ? 'font-mono' : 'font-sans'
              } ${metric.emphasize ? 'text-accent-700' : 'text-primary-900'}`}
            >
              {metric.value}
            </dd>
            <p
              className={`mt-1 text-xs ${
                metric.emphasize
                  ? 'font-medium text-accent-700'
                  : 'text-secondary-600'
              }`}
            >
              {metric.caption}
            </p>
          </div>
        ))}
      </dl>
    </section>
  );
}
