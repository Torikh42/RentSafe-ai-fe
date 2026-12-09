'use client';

import { useState, useCallback } from 'react';
import {
  usePropertiesList,
  usePropertySearch,
} from '@/hooks/use-property-discovery';
import { Navbar } from '@/components/navbar';
import type {
  ListPropertiesResponse,
  SearchPropertiesResponse,
} from '@/lib/api/types.gen';
import { useDebounce } from '@/hooks/use-debounce';
import { DiscoveryFilters } from './DiscoveryFilters';
import { DiscoveryPropertyCard } from './DiscoveryPropertyCard';

interface PropertyDiscoveryClientProps {
  initialData: ListPropertiesResponse | SearchPropertiesResponse;
  initialSearch?: string;
  initialMinPrice?: number;
  initialMaxPrice?: number;
  initialAvailable?: boolean;
}

type DiscoveryItem = ListPropertiesResponse['data'][number];

function DiscoveryListContent({
  isLoading,
  properties,
  hasMore,
  isFetchingNextPage,
  onLoadMore,
}: {
  isLoading: boolean;
  properties: DiscoveryItem[];
  hasMore: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
}) {
  if (isLoading) {
    return (
      <div className="py-8 text-center font-mono text-sm text-secondary-500">
        MEMUAT DATA...
      </div>
    );
  }
  if (properties.length === 0) {
    return (
      <div className="py-8 text-center font-mono text-sm text-secondary-500">
        TIDAK ADA PROPERTI DITEMUKAN
      </div>
    );
  }
  return (
    <>
      {properties.map((property) => (
        <DiscoveryPropertyCard key={property.id} property={property} />
      ))}

      {hasMore && (
        <div className="mt-12 flex justify-center border-t border-secondary-300 pt-12">
          <button
            onClick={onLoadMore}
            disabled={isFetchingNextPage}
            className="rounded border border-primary-900 px-8 py-3 font-mono text-xs font-bold uppercase tracking-widest text-primary-900 transition-colors hover:bg-primary-900 hover:text-white disabled:opacity-50"
          >
            {isFetchingNextPage ? 'MEMUAT...' : 'Muat Lebih Banyak'}
          </button>
        </div>
      )}
    </>
  );
}

export function PropertyDiscoveryClient({
  initialData,
  initialSearch = '',
  initialMinPrice,
  initialMaxPrice,
  initialAvailable,
}: PropertyDiscoveryClientProps) {
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const debouncedSearchQuery = useDebounce(searchQuery, 500);
  const [minPrice] = useState<number | undefined>(initialMinPrice);
  const [maxPrice] = useState<number | undefined>(initialMaxPrice);
  const [available, setAvailable] = useState<boolean | undefined>(
    initialAvailable
  );
  const limit = 12;

  const hasActiveFilters =
    Boolean(debouncedSearchQuery) ||
    minPrice !== undefined ||
    maxPrice !== undefined ||
    available !== undefined;

  const searchQueryResult = usePropertySearch(
    debouncedSearchQuery,
    { minPrice, maxPrice, available },
    limit
  );
  const listQueryResult = usePropertiesList(limit);
  const currentQuery = hasActiveFilters ? searchQueryResult : listQueryResult;

  const properties =
    currentQuery.data?.pages.flatMap((page) => page.data) ??
    (!currentQuery.isFetching ? initialData.data : []);
  const isLoading = currentQuery.isLoading && properties.length === 0;
  const hasMore = Boolean(currentQuery.hasNextPage);

  const handleLoadMore = useCallback(() => {
    void currentQuery.fetchNextPage();
  }, [currentQuery]);

  return (
    <main className="flex min-h-screen flex-col bg-secondary-50 font-sans text-primary-900 selection:bg-primary-500 selection:text-white antialiased">
      <Navbar />

      <div className="mx-auto w-full max-w-7xl flex-grow px-4 py-16 md:px-12 xl:px-16">
        <div className="mb-12 grid grid-cols-12 gap-8">
          <div className="col-span-12 md:col-span-10 md:col-start-2">
            <h1 className="font-display text-5xl font-semibold tracking-tight text-primary-900">
              Properti Tersedia
            </h1>
          </div>
        </div>

        <DiscoveryFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          available={available}
          setAvailable={setAvailable}
        />

        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 md:col-span-10 md:col-start-2">
            <div className="flex w-full flex-col">
              <DiscoveryListContent
                isLoading={isLoading}
                properties={properties}
                hasMore={hasMore}
                isFetchingNextPage={currentQuery.isFetchingNextPage}
                onLoadMore={handleLoadMore}
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
