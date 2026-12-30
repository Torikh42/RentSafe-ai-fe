'use client';

interface PropertyFilterPanelProps {
  minPrice?: number;
  maxPrice?: number;
  available?: boolean;
  onMinPriceChange: (price?: number) => void;
  onMaxPriceChange: (price?: number) => void;
  onAvailableChange: (available?: boolean) => void;
}

export function PropertyFilterPanel({
  minPrice,
  maxPrice,
  available,
  onMinPriceChange,
  onMaxPriceChange,
  onAvailableChange,
}: PropertyFilterPanelProps) {
  const priceRanges = [
    { label: 'Under Rp 2M', min: 0, max: 2000000 },
    { label: 'Rp 2M - Rp 5M', min: 2000000, max: 5000000 },
    { label: 'Rp 5M - Rp 10M', min: 5000000, max: 10000000 },
    { label: 'Over Rp 10M', min: 10000000, max: undefined },
  ];

  return (
    <div className="space-y-6 rounded-2xl border border-primary-100 bg-white p-6 shadow-premium">
      <div>
        <h3 className="mb-4 font-display text-lg font-bold text-primary-900">
          Filters
        </h3>

        {/* Availability Filter */}
        <div className="space-y-3">
          <h4 className="mb-3 text-[10px] font-bold tracking-widest text-primary-400 uppercase">
            Availability
          </h4>

          <label className="group flex cursor-pointer items-center gap-3 rounded-xl p-3 transition-colors hover:bg-primary-50">
            <div className="relative h-4 w-4">
              <input
                type="checkbox"
                checked={available === undefined}
                onChange={() => onAvailableChange(undefined)}
                className="sr-only"
              />
              <div
                className={`h-4 w-4 rounded border-2 transition-all ${
                  available === undefined
                    ? 'border-accent-500 bg-accent-500'
                    : 'border-primary-100 group-hover:border-primary-300'
                }`}
              >
                {available === undefined && (
                  <svg
                    className="h-full w-full p-0.5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
            </div>
            <span className="text-sm font-semibold text-secondary-600 transition-colors group-hover:text-primary-900">
              All Properties
            </span>
          </label>

          <label className="group flex cursor-pointer items-center gap-3 rounded-xl p-3 transition-colors hover:bg-primary-50">
            <div className="relative h-4 w-4">
              <input
                type="checkbox"
                checked={available === true}
                onChange={() => onAvailableChange(true)}
                className="sr-only"
              />
              <div
                className={`h-4 w-4 rounded border-2 transition-all ${
                  available === true
                    ? 'border-accent-500 bg-accent-500'
                    : 'border-primary-100 group-hover:border-primary-300'
                }`}
              >
                {available === true && (
                  <svg
                    className="h-full w-full p-0.5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
            </div>
            <span className="text-sm font-semibold text-secondary-600 transition-colors group-hover:text-primary-900">
              Available Only
            </span>
          </label>

          <label className="group flex cursor-pointer items-center gap-3 rounded-xl p-3 transition-colors hover:bg-primary-50">
            <div className="relative h-4 w-4">
              <input
                type="checkbox"
                checked={available === false}
                onChange={() => onAvailableChange(false)}
                className="sr-only"
              />
              <div
                className={`h-4 w-4 rounded border-2 transition-all ${
                  available === false
                    ? 'border-accent-500 bg-accent-500'
                    : 'border-primary-100 group-hover:border-primary-300'
                }`}
              >
                {available === false && (
                  <svg
                    className="h-full w-full p-0.5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
            </div>
            <span className="text-sm font-semibold text-secondary-600 transition-colors group-hover:text-primary-900">
              Occupied Only
            </span>
          </label>
        </div>

        {/* Price Ranges */}
        <div className="mt-6 border-t border-primary-50 pt-6">
          <h4 className="mb-3 text-[10px] font-bold tracking-widest text-primary-400 uppercase">
            Price Range
          </h4>

          <div className="space-y-2">
            {priceRanges.map((range) => (
              <button
                key={range.label}
                onClick={() => {
                  onMinPriceChange(range.min);
                  onMaxPriceChange(range.max);
                }}
                className={`w-full rounded-xl px-4 py-2.5 text-left text-sm font-bold transition-all ${
                  minPrice === range.min && maxPrice === range.max
                    ? 'border border-accent-500/20 bg-accent-500/10 text-accent-600'
                    : 'border border-transparent text-secondary-500 hover:bg-primary-50 hover:text-primary-900'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Clear Filters */}
      {(minPrice || maxPrice || available !== undefined) && (
        <button
          onClick={() => {
            onMinPriceChange(undefined);
            onMaxPriceChange(undefined);
            onAvailableChange(undefined);
          }}
          className="w-full rounded-lg border border-error-500/30 bg-error-500/10 px-4 py-2 text-sm font-medium text-error-400 transition-colors hover:bg-error-500/20"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );
}
