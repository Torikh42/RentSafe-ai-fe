import '@/lib/api-config';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createProperty,
  deleteProperty,
  listMyProperties,
  updateProperty,
} from '@/lib/api/sdk.gen';
import { queryKeys } from '@/lib/query-keys';
import type {
  CreatePropertyInput,
  UpdatePropertyInput,
} from '@/types/property';

export function useGetMyProperties() {
  return useQuery({
    queryKey: queryKeys.properties.mine(),
    queryFn: async () => {
      const { data } = await listMyProperties();
      return {
        ...data,
        data: data.data.map((item) => ({
          ...item,
          available: item.available ?? true,
        })),
      };
    },
  });
}

export function useCreateProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreatePropertyInput) => {
      const { data } = await createProperty({
        body: {
          name: input.name,
          address: input.address,
          price: input.price,
          description: input.description,
          available:
            input.available !== undefined ? String(input.available) : undefined,
          image: input.image instanceof File ? input.image : undefined,
        },
      });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.properties.all,
      });
    },
  });
}

export function useUpdateProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data: input,
    }: {
      id: string;
      data: UpdatePropertyInput;
    }) => {
      const { data } = await updateProperty({
        path: { id },
        body: {
          name: input.name,
          address: input.address,
          price: input.price,
          description: input.description,
          available:
            input.available !== undefined ? String(input.available) : undefined,
          image: input.image instanceof File ? input.image : undefined,
        },
      });
      return data;
    },
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.properties.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.properties.detail(variables.id),
      });
    },
  });
}

export function useDeleteProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await deleteProperty({ path: { id } });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.properties.all,
      });
    },
  });
}
