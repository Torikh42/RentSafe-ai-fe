import '@/lib/api-config';
import { cache } from 'react';
import { getPropertyDetail, getPropertyInspections } from '@/lib/api/sdk.gen';
import type { GetPropertyDetailResponse } from '@/lib/api/types.gen';
import { ApiError } from '@/lib/errors';
import type { InspectionResponse } from '@/types/inspection';

export type PropertyDetailRecord = GetPropertyDetailResponse['data'] & {
  available: boolean;
};

export const fetchPropertyDetailCached = cache(
  async (id: string): Promise<PropertyDetailRecord | null> => {
    try {
      const { data } = await getPropertyDetail({ path: { id } });
      return {
        ...data.data,
        available: data.data.available ?? true,
      };
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return null;
      }
      throw error;
    }
  }
);

export const fetchPropertyInspectionsCached = cache(
  async (propertyId: string): Promise<InspectionResponse[]> => {
    try {
      const { data } = await getPropertyInspections({ path: { propertyId } });
      return data as unknown as InspectionResponse[];
    } catch {
      return [];
    }
  }
);
