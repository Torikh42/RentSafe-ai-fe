import Image from 'next/image';
import { MapPin } from 'lucide-react';

interface BookingDetailHeroProps {
  property: {
    image?: string | null;
    name: string;
    address: string;
    price: number;
  };
}

export function BookingDetailHero({ property }: BookingDetailHeroProps) {
  return (
    <section className="relative aspect-[4/3] max-h-[400px] w-full overflow-hidden bg-secondary-900">
      {property.image ? (
        <Image
          className="h-full w-full object-cover opacity-80"
          src={property.image}
          alt={property.name}
          fill
          preload
          sizes="100vw"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center font-mono text-xs text-secondary-400">
          TIDAK ADA GAMBAR
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
      <div className="absolute bottom-0 left-0 mx-auto w-full max-w-5xl p-6">
        <h2 className="mb-1 font-display text-2xl font-bold text-white md:text-3xl">
          {property.name}
        </h2>
        <div className="mb-2 flex items-center gap-2 text-secondary-200">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="font-mono text-xs tracking-wider uppercase">
            {property.address}
          </p>
        </div>
        <div className="inline-block rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur-md">
          <p className="font-mono text-sm font-bold text-accent-400">
            Rp {property.price.toLocaleString('id-ID')}{' '}
            <span className="font-normal text-white/60">/ bulan</span>
          </p>
        </div>
      </div>
    </section>
  );
}
