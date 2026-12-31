import '@/lib/api-config';
import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { colors } from '@/lib/colors';
import { QueryProvider } from '@/lib/query-provider';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-plus-jakarta-sans',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-ibm-plex-mono',
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : 'https://rentsafe.ai');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'RentSafe AI | Safe Property Rental Platform',
    template: '%s | RentSafe AI',
  },
  description:
    'Platform perlindungan sewa kos dan apartemen di Indonesia dengan Contract KUHPerdata, Inspection visual, Escrow Midtrans, dan penyelesaian Dispute.',
  keywords: [
    'sewa kos',
    'sewa apartemen',
    'properti Indonesia',
    'kontrak sewa KUHPerdata',
    'escrow deposit',
  ],
  authors: [{ name: 'RentSafe AI' }],
  openGraph: {
    title: 'RentSafe AI',
    description: 'Platform perlindungan sewa kos dan apartemen di Indonesia',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: colors.primary[500],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${plusJakartaSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="font-sans antialiased selection:bg-accent-500 selection:text-primary-900">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
