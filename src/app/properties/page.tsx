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

export default async function PropertiesListingPage({
  searchParams,
}: PropertiesListingPageProps) {
  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q : undefined;
  const minPrice =
    typeof params.minPrice === 'string' &&
    !Number.isNaN(Number(params.minPrice))
      ? Number(params.minPrice)
      : undefined;
  const maxPrice =
    typeof params.maxPrice === 'string' &&
    !Number.isNaN(Number(params.maxPrice))
      ? Number(params.maxPrice)
      : undefined;
  const available =
    typeof params.available === 'string' ? params.available : undefined;
  const hasFilters = Boolean(
    query || minPrice !== undefined || maxPrice !== undefined || available
  );

  let initialData: ListPropertiesResponse | SearchPropertiesResponse;

  try {
    if (hasFilters) {
      const { data } = await searchProperties({
        query: { q: query, minPrice, maxPrice, available, limit: 12 },
      });
      initialData = data;
    } else {
      const { data } = await listProperties({ query: { limit: 12 } });
      initialData = data;
    }
  } catch (error) {
    console.error('Failed to fetch initial properties:', error);
    initialData = {
      message: 'Error',
      data: [],
      pagination: {
        limit: 12,
        hasNext: false,
      },
    };
  }

  // Parse initial query params to pass to client state
  const initialSearch = typeof params.q === 'string' ? params.q : '';
  const initialMinPrice =
    typeof params.minPrice === 'string' ? Number(params.minPrice) : undefined;
  const initialMaxPrice =
    typeof params.maxPrice === 'string' ? Number(params.maxPrice) : undefined;
  const initialAvailable =
    typeof params.available === 'string'
      ? params.available === 'true'
      : undefined;

  return (
    <PropertyDiscoveryClient
      initialData={initialData}
      initialSearch={initialSearch}
      initialMinPrice={initialMinPrice}
      initialMaxPrice={initialMaxPrice}
      initialAvailable={initialAvailable}
    />
  );
}
