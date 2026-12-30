import '@/lib/api-config';
import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { colors } from '@/lib/colors';
import { QueryProvider } from '@/lib/query-provider';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-heading',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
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
    'AI-powered platform untuk menyelesaikan sengketa sewa kos-kosan & apartemen di Indonesia. Smart contracts, AI inspection, dan escrow system.',
  keywords: [
    'sewa kos',
    'sewa apartemen',
    'properti Indonesia',
    'AI smart contract',
    'escrow',
  ],
  authors: [{ name: 'RentSafe AI' }],
  openGraph: {
    title: 'RentSafe AI',
    description: 'Safe and Secure Property Rental Platform',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: colors.primary[900],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${plusJakartaSans.variable} ${spaceGrotesk.variable}`}
    >
      <body className="font-sans antialiased selection:bg-accent-500 selection:text-white">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
