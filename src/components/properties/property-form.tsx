'use client';

import { useEffect, useRef, useState } from 'react';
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
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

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
    <div className="flex max-h-[90vh] flex-col overflow-hidden bg-white">
      <div className="flex shrink-0 items-center justify-between border-b border-primary-50 bg-white p-6">
        <h2
          id="property-form-modal-title"
          className="font-display text-lg font-bold tracking-tight text-primary-900"
        >
          {initialData ? 'Edit Property' : 'Add New Property'}
        </h2>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close property form"
          className="flex h-11 w-11 items-center justify-center rounded-full text-secondary-600 transition-colors hover:bg-primary-50 hover:text-primary-900"
        >
          <X className="h-5 w-5" aria-hidden="true" />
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

          <div className="mt-6 flex shrink-0 justify-end gap-3 border-t border-primary-50 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="h-11 px-6 text-secondary-600 hover:bg-primary-50 hover:text-primary-900"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="h-11 rounded-xl border-transparent bg-primary-500 px-8 font-bold text-white hover:bg-primary-600"
            >
              {isLoading && (
                <Loader2
                  className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              )}
              {initialData ? 'Save Changes' : 'Create Property'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function PropertyFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isLoading,
}: PropertyFormModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    if (!dialog.open) {
      dialog.showModal();
    }

    const handleCancel = (event: Event) => {
      event.preventDefault();
      onCloseRef.current();
    };

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) {
        onCloseRef.current();
      }
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('click', handleBackdropClick);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('click', handleBackdropClick);
      if (dialog.open) {
        dialog.close();
      }
      previousFocusRef.current?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="property-form-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-2xl border border-primary-100 bg-white p-0 text-left shadow-premium backdrop:bg-black/60"
    >
      <PropertyFormInner
        key={initialData?.id ?? 'new'}
        onClose={() => onCloseRef.current()}
        onSubmit={onSubmit}
        initialData={initialData}
        isLoading={isLoading}
      />
    </dialog>
  );
}
