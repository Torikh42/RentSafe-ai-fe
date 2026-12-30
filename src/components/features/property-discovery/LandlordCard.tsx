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
      <h3 className="font-bold text-primary-900 mb-6 text-lg font-display">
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
              className="w-20 h-20 rounded-2xl object-cover border border-primary-100 shadow-sm"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-linear-to-br from-accent-500 to-accent-600 flex items-center justify-center text-white font-bold text-lg">
              {name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-bold text-primary-900 text-lg truncate font-display">
              {name}
            </h4>
            {verified && (
              <Shield className="w-5 h-5 text-accent-500 shrink-0" />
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
