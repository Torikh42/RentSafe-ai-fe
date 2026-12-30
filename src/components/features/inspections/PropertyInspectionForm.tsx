'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Loader2 } from 'lucide-react';
import {
  useAnalyzeInspection,
  useCompareInspection,
  usePropertyInspectionsQuery,
} from '@/hooks/queries/use-inspections';
import { getApiErrorMessage } from '@/lib/api-error';
import type { InspectionResponse } from '@/types/inspection';
import { UploadZone } from './components/UploadZone';
import { InspectionContextSidebar } from './components/InspectionContextSidebar';
import { InspectionResults } from './components/InspectionResults';

interface PropertyInspectionFormProps {
  propertyId: string;
}

export function PropertyInspectionForm({
  propertyId,
}: PropertyInspectionFormProps) {
  const { data: inspections = [], isLoading: checkingBaseline } =
    usePropertyInspectionsQuery(propertyId);
  const analyzeMutation = useAnalyzeInspection(propertyId);
  const compareMutation = useCompareInspection(propertyId);

  const [files, setFiles] = useState<File[]>([]);
  const [type, setType] = useState<'pre' | 'post'>('pre');
  const [status, setStatus] = useState<
    'idle' | 'uploading' | 'success' | 'error'
  >('idle');
  const [result, setResult] = useState<InspectionResponse | null>(null);
  const [error, setError] = useState<string>('');

  const hasBaseline = inspections.some(
    (insp) => insp.type === 'pre' && insp.status === 'completed'
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles) {
      setFiles((prev) => [...prev, ...Array.from(selectedFiles)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0) {
      setError('Please upload at least one image.');
      return;
    }

    setStatus('uploading');
    setError('');

    try {
      const res = await analyzeMutation.mutateAsync({
        propertyId,
        type,
        images: files,
      });

      if (type === 'post') {
        try {
          const comparisonRes = await compareMutation.mutateAsync(res.id);
          setResult(comparisonRes as unknown as InspectionResponse);
        } catch {
          setResult(res as unknown as InspectionResponse);
        }
      } else {
        setResult(res as unknown as InspectionResponse);
      }

      setStatus('success');
    } catch (err: unknown) {
      setError(getApiErrorMessage(err) || 'Failed to analyze inspection.');
      setStatus('error');
    }
  };

  const handleReset = () => {
    setFiles([]);
    setStatus('idle');
    setResult(null);
  };

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-10 flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-accent-50 text-accent-700">
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-semibold tracking-widest text-accent-700 uppercase">
              AI Vision Analysis
            </span>
          </div>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
            Property <span className="text-accent-700 italic">Inspection</span>
          </h1>
        </div>
        <p className="text-foreground-muted max-w-md text-sm">
          Upload clear photos of the property. Our Gemini Vision model will
          analyze the conditions, detect damages, and calculate estimated repair
          costs automatically.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {status === 'idle' || status === 'error' ? (
          <motion.form
            key="form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]"
            onSubmit={handleSubmit}
          >
            <UploadZone
              files={files}
              onFileChange={handleFileChange}
              onRemoveFile={removeFile}
            />

            <InspectionContextSidebar
              type={type}
              setType={setType}
              hasBaseline={hasBaseline}
              checkingBaseline={checkingBaseline}
              filesLength={files.length}
              error={error}
            />
          </motion.form>
        ) : status === 'uploading' ? (
          <motion.div
            key="uploading"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface flex min-h-[500px] flex-col items-center justify-center rounded-2xl border border-border p-12 text-center shadow-sm"
          >
            <div className="relative mb-10 flex h-24 w-24 items-center justify-center">
              <div className="absolute inset-0 animate-ping rounded-full border-2 border-accent-500/30 motion-reduce:animate-none" />
              <div className="absolute inset-2 animate-pulse rounded-full bg-accent-500/20 motion-reduce:animate-none" />
              <Loader2 className="relative h-10 w-10 animate-spin text-accent-500" />
            </div>
            <h2 className="font-display text-3xl font-semibold text-foreground">
              Processing Vision Data
            </h2>
            <p className="text-foreground-muted mt-3 max-w-sm text-sm leading-relaxed">
              Gemini AI is analyzing {files.length} image
              {files.length !== 1 && 's'} to detect material damages, assess
              severity, and calculate standardized repair costs.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {result && (
              <InspectionResults result={result} onReset={handleReset} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
