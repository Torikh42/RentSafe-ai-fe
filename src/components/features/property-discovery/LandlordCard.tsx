'use client';

import Image from 'next/image';
import { Shield } from 'lucide-react';

interface LandlordCardProps {
  name: string;
  image?: string | null;
  verified?: boolean;
}

export function LandlordCard({ name, image, verified }: LandlordCardProps) {
  return (
    <div className="rounded-2xl border border-primary-100 bg-white p-8 shadow-premium">
      <h3 className="mb-6 font-display text-lg font-bold text-primary-900">
        Landlord Information
      </h3>

      <div className="flex items-start gap-6">
        {/* Avatar */}
        <div className="shrink-0">
          {image ? (
            <Image
              src={image}
              alt={name}
              width={80}
              height={80}
              className="h-20 w-20 rounded-2xl border border-primary-100 object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-linear-to-br from-accent-500 to-accent-600 text-lg font-bold text-white">
              {name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-center gap-2">
            <h4 className="truncate font-display text-lg font-bold text-primary-900">
              {name}
            </h4>
            {verified && (
              <Shield className="h-5 w-5 shrink-0 text-accent-500" />
            )}
          </div>
          <p className="text-sm text-secondary-600">
            Pemilik properti terdaftar
          </p>
        </div>
      </div>
    </div>
  );
}
