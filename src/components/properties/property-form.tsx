'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PropertyFormFields } from './PropertyFormFields';
import type { CreatePropertyInput, Property } from '@/types/property';

interface PropertyFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreatePropertyInput) => Promise<void>;
  initialData?: Property | null;
  isLoading?: boolean;
}

function buildInitialFormState(
  initialData?: Property | null
): CreatePropertyInput {
  if (!initialData) {
    return {
      name: '',
      address: '',
      price: 0,
      description: '',
      available: true,
      image: null,
    };
  }
  return {
    name: initialData.name,
    address: initialData.address,
    price: initialData.price,
    description: initialData.description || '',
    available: initialData.available,
    image: initialData.image,
  };
}

function PropertyFormInner({
  onClose,
  onSubmit,
  initialData,
  isLoading,
}: Omit<PropertyFormModalProps, 'isOpen'>) {
  const [formData, setFormData] = useState<CreatePropertyInput>(() =>
    buildInitialFormState(initialData)
  );
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    () => initialData?.image || null
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFiles([file]);
      setFormData({ ...formData, image: file });
      setPreviewUrl(null);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFiles([]);
    setFormData({ ...formData, image: null });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      className="fixed left-[50%] top-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%] border border-primary-100 bg-white shadow-premium sm:rounded-3xl overflow-hidden flex flex-col max-h-[90vh]"
    >
      <div className="p-6 border-b border-primary-50 flex items-center justify-between bg-white shrink-0">
        <h2 className="text-lg font-bold tracking-tight text-primary-900 font-display">
          {initialData ? 'Edit Property' : 'Add New Property'}
        </h2>
        <button
          onClick={onClose}
          className="rounded-full p-2 text-secondary-400 hover:bg-primary-50 hover:text-primary-900 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="overflow-y-auto p-6 pt-2">
        <form onSubmit={handleSubmit} className="grid gap-4 py-2">
          <PropertyFormFields
            formData={formData}
            setFormData={setFormData}
            selectedFiles={selectedFiles}
            previewUrl={previewUrl}
            handleFileChange={handleFileChange}
            handleRemoveFile={handleRemoveFile}
          />

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-primary-50 shrink-0">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="text-secondary-500 hover:text-primary-900 hover:bg-primary-50 h-10 px-6"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-primary-900 hover:bg-primary-800 text-white border-transparent px-8 h-10 rounded-xl font-bold"
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {initialData ? 'Save Changes' : 'Create Property'}
            </Button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}

export function PropertyFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isLoading,
}: PropertyFormModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />
          <PropertyFormInner
            key={initialData?.id ?? 'new'}
            onClose={onClose}
            onSubmit={onSubmit}
            initialData={initialData}
            isLoading={isLoading}
          />
        </>
      )}
    </AnimatePresence>
  );
}
