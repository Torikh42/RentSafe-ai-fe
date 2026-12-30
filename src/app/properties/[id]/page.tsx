import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { PropertySidebar } from '@/components/properties/PropertySidebar';
import { InspectionHistoryTable } from '@/components/properties/InspectionHistoryTable';
import {
  fetchPropertyDetailCached,
  fetchPropertyInspectionsCached,
} from '@/lib/server/property-detail';

interface PropertyDetailPageProps {
  params: Promise<{ id: string }>;
}

function toParagraphEntries(description: string) {
  let offset = 0;
  return description
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .map((text) => {
      const key = `${offset}-${text.slice(0, 24)}`;
      offset += text.length + 1;
      return { key, text };
    });
}

export async function generateMetadata({
  params,
}: PropertyDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const property = await fetchPropertyDetailCached(id);

  if (!property) {
    return {
      title: 'Properti Tidak Ditemukan',
    };
  }

  const description =
    property.description?.trim().slice(0, 160) ||
    `${property.name} di ${property.address} dengan harga Rp ${property.price.toLocaleString('id-ID')} per bulan.`;

  return {
    title: property.name,
    description,
    openGraph: {
      title: property.name,
      description,
      images: property.image ? [{ url: property.image }] : undefined,
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: PropertyDetailPageProps) {
  const { id } = await params;
  const [property, inspections] = await Promise.all([
    fetchPropertyDetailCached(id),
    fetchPropertyInspectionsCached(id),
  ]);

  if (!property) {
    notFound();
  }

  const paragraphs = property.description
    ? toParagraphEntries(property.description)
    : [];

  return (
    <div className="flex min-h-screen flex-col bg-secondary-50 font-sans text-primary-900 antialiased selection:bg-primary-500 selection:text-white">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-grow px-4 pt-12 pb-32 md:px-12 xl:px-16">
        <div className="mb-12 flex items-center justify-between border-b border-secondary-300 pb-4">
          <Link
            href="/properties"
            className="font-mono text-[13px] font-semibold tracking-wide text-secondary-500 transition-colors hover:text-primary-700"
          >
            Properti / Detail
          </Link>
          <div className="font-mono text-[13px] tracking-wider text-secondary-500">
            ID: {property.id}
          </div>
        </div>

        <div className="mb-24 grid animate-fade-in grid-cols-1 gap-8 motion-reduce:animate-none md:grid-cols-12 md:gap-12">
          <div className="space-y-8 md:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-secondary-300 bg-secondary-100">
              {property.image ? (
                <Image
                  src={property.image}
                  alt={property.name}
                  fill
                  preload
                  sizes="(min-width: 768px) 58vw, 100vw"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-mono text-xs text-secondary-400">
                  TIDAK ADA GAMBAR
                </div>
              )}
            </div>

            <div className="pr-0 md:pr-12">
              <h1 className="mb-4 font-display text-4xl font-semibold tracking-tight text-primary-900 lg:text-5xl">
                {property.name}
              </h1>
              <p className="mb-8 border-l-2 border-primary-500 pl-4 font-mono text-[13px] tracking-widest text-secondary-600 uppercase">
                {property.address}
              </p>

              {paragraphs.length > 0 ? (
                <div className="space-y-6 font-sans text-lg leading-relaxed text-secondary-700">
                  {paragraphs.map((paragraph) => (
                    <p key={paragraph.key}>{paragraph.text}</p>
                  ))}
                </div>
              ) : (
                <div className="font-sans text-lg leading-relaxed text-secondary-700">
                  Tidak ada deskripsi tersedia untuk properti ini.
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-5">
            <PropertySidebar property={property} inspections={inspections} />
          </div>
        </div>

        <InspectionHistoryTable inspections={inspections} />
      </main>

      <Footer />
    </div>
  );
}
