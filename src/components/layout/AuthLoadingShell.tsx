import { Loader2 } from 'lucide-react';

export function AuthLoadingShell() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="relative flex h-14 w-14 items-center justify-center">
          <div className="absolute inset-0 animate-ping rounded-full bg-accent-500/20 motion-reduce:animate-none" />
          <Loader2
            className="h-7 w-7 animate-spin text-accent-500"
            aria-hidden="true"
          />
        </div>
        <p className="animate-pulse text-sm font-medium tracking-widest text-primary-500 uppercase motion-reduce:animate-none">
          Authenticating
        </p>
      </div>
    </div>
  );
}
