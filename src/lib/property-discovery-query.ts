import type { InfiniteData } from '@tanstack/react-query';
import type {
  ListPropertiesResponse,
  SearchPropertiesResponse,
} from '@/lib/api/types.gen';

export type DiscoveryPage = ListPropertiesResponse | SearchPropertiesResponse;

export interface DiscoveryFilters {
  query: string;
  minPrice?: number;
  maxPrice?: number;
  available?: boolean;
}

export interface DiscoveryHydrationInput<TPage extends DiscoveryPage> {
  initialData: TPage | undefined;
  initialDataUpdatedAt: number;
  initialFilters: DiscoveryFilters;
  currentFilters: DiscoveryFilters;
}

export interface DiscoveryHydrationOptions<TPage extends DiscoveryPage> {
  listEnabled: boolean;
  searchEnabled: boolean;
  listInitialData: InfiniteData<TPage, string | undefined> | undefined;
  listInitialDataUpdatedAt: number | undefined;
  searchInitialData: InfiniteData<TPage, string | undefined> | undefined;
  searchInitialDataUpdatedAt: number | undefined;
}

export function hasActiveDiscoveryFilters(filters: DiscoveryFilters): boolean {
  return (
    Boolean(filters.query) ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined ||
    filters.available !== undefined
  );
}

export function isSameDiscoveryFilters(
  a: DiscoveryFilters,
  b: DiscoveryFilters
): boolean {
  return (
    a.query === b.query &&
    a.minPrice === b.minPrice &&
    a.maxPrice === b.maxPrice &&
    a.available === b.available
  );
}

export function toInfiniteInitialData<TPage extends DiscoveryPage>(
  page: TPage
): InfiniteData<TPage, string | undefined> {
  return {
    pages: [page],
    pageParams: [undefined],
  };
}

export function buildDiscoveryHydrationOptions<TPage extends DiscoveryPage>({
  initialData,
  initialDataUpdatedAt,
  initialFilters,
  currentFilters,
}: DiscoveryHydrationInput<TPage>): DiscoveryHydrationOptions<TPage> {
  const hasCurrentFilters = hasActiveDiscoveryFilters(currentFilters);
  const matchesInitial =
    initialData !== undefined &&
    isSameDiscoveryFilters(initialFilters, currentFilters);

  const hydratedData = matchesInitial
    ? toInfiniteInitialData(initialData)
    : undefined;
  const hydratedUpdatedAt = matchesInitial ? initialDataUpdatedAt : undefined;

  return {
    listEnabled: !hasCurrentFilters,
    searchEnabled: hasCurrentFilters,
    listInitialData: !hasCurrentFilters ? hydratedData : undefined,
    listInitialDataUpdatedAt: !hasCurrentFilters
      ? hydratedUpdatedAt
      : undefined,
    searchInitialData: hasCurrentFilters ? hydratedData : undefined,
    searchInitialDataUpdatedAt: hasCurrentFilters
      ? hydratedUpdatedAt
      : undefined,
  };
}
