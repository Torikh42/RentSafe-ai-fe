interface DiscoveryFiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  available: boolean | undefined;
  setAvailable: (val: boolean | undefined) => void;
}

export function DiscoveryFilters({
  searchQuery,
  setSearchQuery,
  available,
  setAvailable,
}: DiscoveryFiltersProps) {
  return (
    <div className="mb-16 grid grid-cols-12 gap-8">
      <div className="col-span-12 md:col-span-10 md:col-start-2">
        <div className="flex flex-wrap gap-6 border-b border-secondary-300 pb-6">
          <div className="flex min-w-[200px] flex-col gap-2">
            <label
              htmlFor="search-property"
              className="font-mono text-[11px] font-semibold tracking-wider text-secondary-600 uppercase"
            >
              Pencarian
            </label>
            <div className="relative">
              <input
                id="search-property"
                type="text"
                placeholder="Nama properti..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                }}
                className="w-full appearance-none border-b border-secondary-300 bg-transparent px-0 py-2 font-sans text-base text-primary-900 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:outline-none"
              />
            </div>
          </div>

          <div className="flex min-w-[200px] flex-col gap-2">
            <label
              htmlFor="availability-filter"
              className="font-mono text-[11px] font-semibold tracking-wider text-secondary-600 uppercase"
            >
              Ketersediaan
            </label>
            <div className="relative">
              <select
                id="availability-filter"
                value={available === undefined ? '' : available.toString()}
                onChange={(e) => {
                  const val = e.target.value;
                  setAvailable(val === '' ? undefined : val === 'true');
                }}
                className="w-full cursor-pointer appearance-none border-b border-secondary-300 bg-transparent px-0 py-2 font-sans text-base text-primary-900 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <option value="">Semua Status</option>
                <option value="true">Tersedia</option>
                <option value="false">Disewa</option>
              </select>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-0 -translate-y-1/2 text-secondary-600"
              >
                ▼
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
