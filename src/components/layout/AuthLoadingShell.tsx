import { Loader2 } from 'lucide-react';

export function AuthLoadingShell() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="relative flex h-14 w-14 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-accent-500/20 animate-ping motion-reduce:animate-none" />
          <Loader2
            className="h-7 w-7 text-accent-500 animate-spin"
            aria-hidden="true"
          />
        </div>
        <p className="text-sm font-medium uppercase tracking-widest text-primary-500 animate-pulse motion-reduce:animate-none">
          Authenticating
        </p>
      </div>
    </div>
  );
}
