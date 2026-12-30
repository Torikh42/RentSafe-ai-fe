import { Loader2 } from 'lucide-react';

export function AuthLoadingShell() {
  return (
    <output
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white"
    >
      <Loader2
        className="h-7 w-7 animate-spin text-accent-700 motion-reduce:animate-none"
        aria-hidden="true"
      />
      <p className="text-sm font-medium tracking-widest text-primary-500 uppercase">
        Authenticating
      </p>
    </output>
  );
}
