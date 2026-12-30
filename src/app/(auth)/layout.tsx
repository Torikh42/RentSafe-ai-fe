import Image from 'next/image';
import Link from 'next/link';

/**
 * Shared auth layout for /login and /register pages.
 * Handles: split-screen premium design with immersive image and text overlays.
 */
export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background selection:bg-accent-500/30">
      {/* Left Panel - Immersive Hero Illustration */}
      <div className="relative hidden bg-primary-950 lg:block lg:w-1/2">
        {/* Full Bleed Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/auth.png"
            alt="RentSafe AI Security Background"
            fill
            fetchPriority="high"
            sizes="(min-width: 1024px) 50vw, 1px"
            className="object-cover opacity-60"
          />
          {/* Gradients for text readability */}
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-primary-950 via-primary-950/20 to-primary-950/40" />
          <div className="absolute inset-0 z-10 bg-gradient-to-r from-primary-950/40 to-transparent" />
        </div>

        {/* Brand Overlay (Top Left) */}
        <div className="absolute top-0 left-0 z-20 w-full p-12">
          <Link href="/" className="group flex w-fit items-center gap-3">
            <div className="relative h-10 w-10 overflow-hidden rounded-xl bg-white shadow-2xl transition-transform duration-500 group-hover:scale-110">
              <Image
                src="/images/logo.jpg"
                alt="RentSafe AI Logo"
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-xl leading-tight font-bold tracking-tight text-white">
                RentSafe <span className="text-accent-500">AI</span>
              </span>
              <span className="text-[10px] font-semibold tracking-[0.2em] text-primary-200 uppercase">
                Platform Sewa Aman
              </span>
            </div>
          </Link>
        </div>

        {/* Marketing Overlay (Bottom Left) */}
        <div className="absolute bottom-0 left-0 z-20 w-full p-12">
          <div className="max-w-md animate-slide-up motion-reduce:animate-none">
            <div className="mb-4 flex items-center gap-2">
              <span className="h-px w-8 bg-accent-500" aria-hidden="true" />
              <span className="text-[11px] font-bold tracking-widest text-accent-400 uppercase">
                Perlindungan Deposit
              </span>
            </div>
            <h2 className="mb-4 font-display text-4xl leading-tight font-medium text-white">
              Sewa properti dengan <br />
              <span className="text-accent-400 italic">bukti jelas.</span>
            </h2>
            <p className="max-w-sm text-sm leading-relaxed font-medium text-primary-100">
              Kelola Contract KUHPerdata, dokumentasi Inspection visual, Escrow
              Midtrans, dan penyelesaian Dispute dalam satu alur transparan.
            </p>
          </div>
        </div>
      </div>

      {/* Right Panel - Auth Content */}
      <div className="bg-surface relative flex w-full flex-col items-center justify-center overflow-y-auto lg:w-1/2">
        <div className="relative z-10 flex min-h-fit w-full max-w-md flex-col px-8 py-12">
          {/* Mobile Logo Only */}
          <div className="mb-12 flex justify-center lg:hidden">
            <Link href="/" className="flex items-center gap-3">
              <div className="relative h-10 w-10 overflow-hidden rounded-xl bg-white shadow-lg">
                <Image
                  src="/images/logo.jpg"
                  alt="Logo"
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
              <span className="text-xl font-bold text-foreground">
                RentSafe <span className="text-accent-500">AI</span>
              </span>
            </Link>
          </div>

          <div className="animate-fade-in motion-reduce:animate-none">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
