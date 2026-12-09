import '@/lib/api-config';
import { listProperties, searchProperties } from '@/lib/api/sdk.gen';
import type {
  ListPropertiesResponse,
  SearchPropertiesResponse,
} from '@/lib/api/types.gen';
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
  return typeof value === 'string' ? value === 'true' : undefined;
}

export default async function PropertiesListingPage({
  searchParams,
}: PropertiesListingPageProps) {
  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q : '';
  const minPrice = parseNumberParam(params.minPrice);
  const maxPrice = parseNumberParam(params.maxPrice);
  const availableStr =
    typeof params.available === 'string' ? params.available : undefined;
  const hasFilters = Boolean(
    query || minPrice !== undefined || maxPrice !== undefined || availableStr
  );

  let initialData: ListPropertiesResponse | SearchPropertiesResponse;
  try {
    initialData = hasFilters
      ? (
          await searchProperties({
            query: {
              q: query || undefined,
              minPrice,
              maxPrice,
              available: availableStr,
              limit: 12,
            },
          })
        ).data
      : (await listProperties({ query: { limit: 12 } })).data;
  } catch {
    initialData = {
      message: 'Error',
      data: [],
      pagination: { limit: 12, hasNext: false },
    };
  }

  return (
    <PropertyDiscoveryClient
      initialData={initialData}
      initialSearch={query}
      initialMinPrice={minPrice}
      initialMaxPrice={maxPrice}
      initialAvailable={parseBoolParam(params.available)}
    />
  );
}
