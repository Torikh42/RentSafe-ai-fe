import { Loader2 } from 'lucide-react';

export default function RootLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
      <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      <p className="text-sm font-medium text-secondary-600">Loading page...</p>
    </div>
  );
}
