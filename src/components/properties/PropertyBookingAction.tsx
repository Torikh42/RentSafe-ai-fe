'use client';

import Link from 'next/link';
import { useSession } from '@/lib/auth-client';
import { useHydrated } from '@/hooks/use-hydrated';

interface PropertyBookingActionProps {
  propertyId: string;
  available: boolean;
  landlordId: string;
}

export function PropertyBookingAction({
  propertyId,
  available,
  landlordId,
}: PropertyBookingActionProps) {
  const { data: session } = useSession();
  const hydrated = useHydrated();
  const isOwner = hydrated && session?.user?.id === landlordId;

  if (isOwner) {
    return (
      <div className="space-y-3">
        <p className="rounded border border-primary-200 bg-primary-50 px-3 py-2 text-center font-mono text-[11px] font-semibold uppercase tracking-wider text-primary-700">
          Properti Milik Anda
        </p>
        <Link
          href={`/landlord/properties/${propertyId}/inspect`}
          className="flex min-h-11 w-full items-center justify-center bg-primary-900 px-6 py-4 font-sans text-base font-bold text-white transition-colors hover:bg-primary-800"
        >
          Kelola Inspeksi
        </Link>
      </div>
    );
  }

  if (!available) {
    return (
      <button
        type="button"
        disabled
        className="flex min-h-11 w-full cursor-not-allowed items-center justify-center bg-secondary-200 px-6 py-4 font-sans text-base font-bold text-secondary-500"
      >
        Tidak Tersedia
      </button>
    );
  }

  return (
    <Link
      href={`/properties/${propertyId}/book`}
      className="flex min-h-11 w-full items-center justify-center bg-accent-500 px-6 py-4 font-sans text-base font-bold text-primary-900 transition-colors hover:bg-accent-400"
    >
      Ajukan Sewa
    </Link>
  );
}
