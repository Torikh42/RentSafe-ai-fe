import type { NextConfig } from 'next';
import { withSentryConfig } from '@sentry/nextjs/config';
import './src/env';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Prevent @sentry/nextjs from adding itself to serverExternalPackages under Bun (breaks /var/task hashed symlink resolution on Vercel).
  transpilePackages: ['@sentry/nextjs'],

  // Image configuration
  images: {
    unoptimized: process.env.NODE_ENV === 'development',
    formats: ['image/webp', 'image/avif'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },

  // Experimental features
  experimental: {
    // React Compiler (opsional, stabil di Next.js 15)
    // reactCompiler: true,
  },

  // Headers for security
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG || 'torikh-42',
  project: process.env.SENTRY_PROJECT || 'rentsafe-ai-fe',
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  widenClientFileUpload: true,
  // Disable Sentry's auto-generated /sentry-tunnel route on Vercel; we serve /monitoring ourselves.
  tunnelRoute: false,
  sourcemaps: {
    delete: true,
  },
});
