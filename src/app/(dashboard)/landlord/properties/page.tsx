'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus } from 'lucide-react';
import {
  useGetMyProperties,
  useCreateProperty,
  useUpdateProperty,
  useDeleteProperty,
} from '@/hooks/use-properties';
import type { Property, CreatePropertyInput } from '@/types/property';
import { PropertiesFilter } from '@/components/features/properties/PropertiesFilter';
import { PropertiesGrid } from '@/components/features/properties/PropertiesGrid';
import { PropertyFormModal } from '@/components/properties/property-form';
import { Button } from '@/components/ui/button';

export default function LandlordPropertiesPage() {
  const searchParams = useSearchParams();
  const { data: propertiesResponse, isLoading, isError } = useGetMyProperties();
  const createMutation = useCreateProperty();
  const updateMutation = useUpdateProperty();
  const deleteMutation = useDeleteProperty();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAvailable, setFilterAvailable] = useState<boolean | null>(null);

  const handleOpenCreate = useCallback(() => {
    setEditingProperty(null);
    setIsModalOpen(true);
  }, []);

  // Automatically open create modal if redirect query has ?add=true
  useEffect(() => {
    if (searchParams.get('add') === 'true') {
      handleOpenCreate();
    }
  }, [searchParams, handleOpenCreate]);

  const allProperties = propertiesResponse?.data ?? [];

  const filteredProperties = allProperties.filter((p) => {
    const matchSearch =
      searchQuery === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchFilter =
      filterAvailable === null || p.available === filterAvailable;
    return matchSearch && matchFilter;
  });

  const handleOpenEdit = (property: Property) => {
    setEditingProperty(property);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setActionError(null);
    setPendingDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    try {
      setActionError(null);
      await deleteMutation.mutateAsync(pendingDeleteId);
      setPendingDeleteId(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to delete property'
      );
    }
  };

  const handleSubmit = async (data: CreatePropertyInput) => {
    try {
      setActionError(null);
      if (editingProperty) {
        await updateMutation.mutateAsync({ id: editingProperty.id, data });
      } else {
        await createMutation.mutateAsync(data);
      }
      setIsModalOpen(false);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'Failed to save property'
      );
    }
  };

  const isMutating = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="w-full space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="font-sans text-3xl font-semibold tracking-tight text-primary-900">
            Properties
          </h1>
          <p className="mt-1 text-sm text-secondary-500">
            Manage your rental listings and track their availability status.
          </p>
        </div>

        <Button
          onClick={handleOpenCreate}
          className="rounded-lg bg-primary-500 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-sm hover:bg-primary-600"
        >
          <Plus className="mr-1 h-3.5 w-3.5" /> Add Property
        </Button>
      </div>

      <div className="space-y-6">
        {actionError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {actionError}
          </div>
        )}

        {pendingDeleteId && (
          <div
            role="alertdialog"
            aria-label="Confirm property deletion"
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
          >
            <p className="text-sm font-medium text-red-900">
              Delete this property? This action cannot be undone.
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPendingDeleteId(null)}
                disabled={deleteMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={confirmDelete}
                disabled={deleteMutation.isPending}
                className="bg-red-600 text-white hover:bg-red-700"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
              </Button>
            </div>
          </div>
        )}

        <PropertiesFilter
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filterAvailable={filterAvailable}
          setFilterAvailable={setFilterAvailable}
        />

        <PropertiesGrid
          isLoading={isLoading}
          isError={isError}
          properties={filteredProperties}
          searchQuery={searchQuery}
          filterAvailable={filterAvailable}
          onAddProperty={handleOpenCreate}
          onEditProperty={handleOpenEdit}
          onDeleteProperty={handleDelete}
        />
      </div>

      {/* Property Create/Edit Modal */}
      <PropertyFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        initialData={editingProperty}
        isLoading={isMutating}
      />
    </div>
  );
}
