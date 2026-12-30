'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { MapPin, BadgeDollarSign } from 'lucide-react';
import type { Property } from '@/types/property';

interface PropertyListCardProps {
  property: Property;
  index?: number;
}

export function PropertyListCard({
  property,
  index = 0,
}: PropertyListCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      whileHover={{ y: -4 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-primary-100 bg-white shadow-sm transition-all duration-300 hover:border-accent-500/50 hover:shadow-premium"
    >
      {/* Top Status Bar */}
      <div
        className={`h-1.5 w-full ${
          property.available
            ? 'bg-gradient-to-r from-accent-500 via-accent-400 to-accent-600'
            : 'bg-secondary-200'
        }`}
      />

      <div className="flex flex-1 flex-col p-5">
        {/* Header */}
        <div className="mb-4">
          <h3 className="line-clamp-2 font-display text-lg leading-tight font-bold text-primary-900">
            {property.name}
          </h3>
        </div>

        {/* Details */}
        <div className="mb-6 flex-1 space-y-2.5">
          <div className="flex items-center gap-2 text-sm text-secondary-500">
            <MapPin className="h-4 w-4 flex-shrink-0 text-secondary-400" />
            <span className="truncate">{property.address}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-primary-50 p-1.5">
              <BadgeDollarSign className="h-4 w-4 flex-shrink-0 text-accent-500" />
            </div>
            <span className="text-lg font-black tracking-tight text-primary-900">
              Rp {property.price.toLocaleString('id-ID')}
            </span>
            <span className="text-xs font-medium text-secondary-600">
              / month
            </span>
          </div>
        </div>

        {/* Description */}
        {property.description && (
          <p className="mb-4 line-clamp-2 border-t border-primary-50 pt-4 pb-4 text-xs leading-relaxed text-secondary-500">
            {property.description}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-primary-50 pt-4">
          <div className="flex items-center gap-2">
            <div
              className={`h-2 w-2 rounded-full ${
                property.available ? 'bg-success-500' : 'bg-secondary-300'
              }`}
            />
            <span className="text-xs font-medium text-secondary-600">
              {property.available ? 'Available' : 'Occupied'}
            </span>
          </div>

          <Link
            href={`/properties/${property.id}`}
            className="ml-auto inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-xs font-bold text-accent-700 transition-colors duration-200 hover:bg-accent-700 hover:text-white"
          >
            View Details
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
