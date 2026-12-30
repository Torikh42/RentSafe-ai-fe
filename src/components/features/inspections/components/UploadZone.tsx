import Image from 'next/image';
import { UploadCloud, X } from 'lucide-react';
import { useObjectUrls } from '@/hooks/use-object-urls';

interface UploadZoneProps {
  inputId?: string;
  files: File[];
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveFile: (index: number) => void;
}

export function UploadZone({
  inputId,
  files,
  onFileChange,
  onRemoveFile,
}: UploadZoneProps) {
  const previews = useObjectUrls(files);

  return (
    <div className="flex flex-col gap-4">
      <div className="group relative flex min-h-[140px] w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-primary-100 bg-primary-50/20 transition-all duration-300 hover:border-accent-500/50 hover:bg-primary-50/50">
        <input
          id={inputId}
          type="file"
          multiple
          accept="image/*"
          onChange={onFileChange}
          aria-label="Upload property photos"
          className="absolute inset-0 z-10 cursor-pointer opacity-0"
        />

        <div className="pointer-events-none z-20 flex flex-col items-center p-4 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-primary-100 bg-white text-primary-600 shadow-sm transition-all duration-500 group-hover:scale-110 group-hover:bg-accent-500 group-hover:text-white">
            <UploadCloud className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="text-sm font-bold text-primary-900">
            Upload Property Photos
          </h3>
          <p className="mt-1 text-[10px] font-medium text-secondary-500">
            JPG, PNG or WEBP (Max 5MB)
          </p>
        </div>
      </div>

      {previews.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {previews.map((entry, i) => (
            <div
              key={entry.key}
              className="group bg-surface relative aspect-square animate-in overflow-hidden rounded-xl border border-border duration-200 zoom-in-95 fade-in motion-reduce:animate-none"
            >
              <Image
                src={entry.url}
                alt={`Preview of ${entry.file.name}`}
                fill
                unoptimized
                sizes="(min-width: 640px) 25vw, 50vw"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 transition-opacity group-hover:opacity-100" />
              <button
                type="button"
                onClick={() => onRemoveFile(i)}
                aria-label={`Remove ${entry.file.name}`}
                className="absolute top-2 right-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white opacity-100 transition-opacity hover:bg-error-600 focus-visible:opacity-100 md:h-9 md:w-9 md:opacity-0 md:group-hover:opacity-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
