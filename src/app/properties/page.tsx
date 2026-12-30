import '@/lib/api-config';
import { listProperties, searchProperties } from '@/lib/api/sdk.gen';
import type {
  ListPropertiesResponse,
  SearchPropertiesResponse,
} from '@/lib/api/types.gen';
import { hasActiveDiscoveryFilters } from '@/lib/property-discovery-query';
import { PropertyDiscoveryClient } from '@/components/features/property-discovery/PropertyDiscoveryClient';

interface PropertiesListingPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function parseNumberParam(
  value: string | string[] | undefined
): number | undefined {
  if (typeof value !== 'string') return undefined;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function parseBoolParam(
  value: string | string[] | undefined
): boolean | undefined {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

export default async function PropertiesListingPage({
  searchParams,
}: PropertiesListingPageProps) {
  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q : '';
  const minPrice = parseNumberParam(params.minPrice);
  const maxPrice = parseNumberParam(params.maxPrice);
  const available = parseBoolParam(params.available);
  const hasFilters = hasActiveDiscoveryFilters({
    query,
    minPrice,
    maxPrice,
    available,
  });

  const initialData: ListPropertiesResponse | SearchPropertiesResponse =
    hasFilters
      ? (
          await searchProperties({
            query: {
              q: query || undefined,
              minPrice,
              maxPrice,
              available:
                available !== undefined ? String(available) : undefined,
              limit: 12,
            },
          })
        ).data
      : (await listProperties({ query: { limit: 12 } })).data;

  const filterKey = `${query}|${minPrice ?? ''}|${maxPrice ?? ''}|${available ?? ''}`;

  return (
    <PropertyDiscoveryClient
      key={filterKey}
      initialData={initialData}
      initialSearch={query}
      initialMinPrice={minPrice}
      initialMaxPrice={maxPrice}
      initialAvailable={available}
    />
  );
}
