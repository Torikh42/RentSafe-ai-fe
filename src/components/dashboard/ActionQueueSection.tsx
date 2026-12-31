import Link from 'next/link';
import type { DashboardActionItem } from '@/lib/dashboard-overview-model';

interface ActionQueueSectionProps {
  items: readonly DashboardActionItem[];
}

export function ActionQueueSection({ items }: ActionQueueSectionProps) {
  const summaryText =
    items.length === 0 ? 'Semua tertangani' : `${items.length} item menunggu`;

  return (
    <section
      aria-labelledby="action-queue-heading"
      className="rounded-xl border border-secondary-200 bg-white"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-secondary-200 px-6 py-4">
        <h2
          id="action-queue-heading"
          className="text-base font-semibold text-primary-900"
        >
          Perlu Tindakan
        </h2>
        <span className="text-xs font-medium text-secondary-600">
          {summaryText}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="px-6 py-10">
          <p className="text-sm font-medium text-primary-900">
            Tidak ada antrian yang menunggu
          </p>
          <p className="mt-1 text-sm text-secondary-600">
            Tidak ada Booking atau Contract yang membutuhkan tindakan Anda saat
            ini.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-secondary-100">
          {items.map((item, index) => {
            const isTop = index === 0;
            const categoryLabel =
              item.category === 'booking' ? 'Booking' : 'Contract';

            return (
              <li
                key={item.id}
                className="flex flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-secondary-600">
                    {categoryLabel}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-primary-900">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-sm text-secondary-600">
                    {item.description}
                  </p>
                </div>

                <Link
                  href={item.href}
                  className={`inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none ${
                    isTop
                      ? 'bg-accent-500 text-primary-900 hover:bg-accent-600 focus-visible:ring-accent-500'
                      : 'border border-secondary-200 bg-white text-primary-900 hover:bg-secondary-50 focus-visible:ring-primary-500'
                  }`}
                >
                  {item.ctaLabel}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
