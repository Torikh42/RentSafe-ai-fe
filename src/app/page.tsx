import Link from 'next/link';
import Image from 'next/image';
import { Footer } from '@/components/footer';
import { Navbar } from '@/components/navbar';

const PROTECTION_STAGES = [
  {
    step: '01',
    label: 'CONTRACT',
    description:
      'Perjanjian sewa berbasis KUHPerdata lengkap dengan Fairness Score sebelum tanda tangan.',
  },
  {
    step: '02',
    label: 'INSPECTION',
    description:
      'Dokumentasi visual Baseline Inspection dan Check-out Inspection untuk membedakan kerusakan baru dari pemakaian wajar.',
  },
  {
    step: '03',
    label: 'ESCROW',
    description:
      'Deposit ditahan terpisah melalui Midtrans hingga masa sewa selesai atau Settlement disetujui.',
  },
  {
    step: '04',
    label: 'DISPUTE',
    description:
      'Mediasi terstruktur hingga 2 Mediation Round dengan Verdict tertulis sebelum eskalasi Admin.',
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-secondary-50 font-sans text-primary-900 antialiased selection:bg-primary-500 selection:text-white">
      <Navbar />

      <main className="flex-grow">
        {/* Section 1: Hero */}
        <section className="grid grid-cols-1 items-center gap-8 border-b border-secondary-200 px-4 py-16 md:px-12 lg:grid-cols-12 lg:py-24 xl:px-16">
          <div className="lg:col-span-5 lg:pr-12">
            <h1 className="mb-6 font-display text-5xl leading-[1.05] font-semibold tracking-tight text-primary-900 lg:text-[42px] xl:text-6xl">
              Sewa Properti
              <br />
              Tanpa Sengketa.
            </h1>

            <p className="mb-8 max-w-sm text-base leading-relaxed text-secondary-600">
              Platform perlindungan sewa kos dan apartemen di Indonesia. Kelola
              Contract KUHPerdata, Inspection visual, dan Escrow Deposit dalam
              satu alur terdokumentasi.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/properties"
                className="inline-flex min-h-11 items-center rounded border border-transparent bg-accent-500 px-6 py-3 font-mono text-xs font-bold tracking-widest text-primary-900 uppercase transition-colors hover:bg-accent-400"
              >
                Cari Properti
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-11 items-center rounded border border-primary-500 bg-transparent px-6 py-3 font-mono text-xs font-bold tracking-widest text-primary-500 uppercase transition-colors hover:bg-primary-50"
              >
                Daftar Tenant
              </Link>
            </div>
          </div>

          <div className="relative mt-8 hidden overflow-hidden rounded-xl border border-secondary-200 bg-secondary-100/50 lg:col-span-7 lg:mt-0 lg:block">
            <Image
              src="/images/hero_image.png"
              alt="Meja kayu minimalis dengan smartphone menampilkan aplikasi RentSafe AI"
              width={1000}
              height={800}
              fetchPriority="high"
              sizes="(min-width: 1024px) 58vw, 1px"
              className="h-full w-full object-cover shadow-premium"
            />
          </div>
        </section>

        {/* Section 2: Core Capabilities */}
        <section>
          <div className="grid grid-cols-1 items-center gap-12 border-b border-secondary-200 px-4 py-16 md:px-12 lg:grid-cols-12 xl:px-16">
            <div className="max-w-2xl lg:col-span-6 lg:col-start-1">
              <div className="mb-2 font-mono text-[11px] font-semibold tracking-widest text-secondary-600 uppercase">
                Legal &amp; Kepatuhan
              </div>
              <h2 className="mb-4 font-display text-2xl font-semibold text-primary-900 lg:text-3xl">
                Kontrak Sewa KUHPerdata
              </h2>
              <p className="mb-6 text-base leading-relaxed text-secondary-600">
                Setiap Booking yang disetujui menghasilkan draf Contract dengan
                klausul standar KUHPerdata dan Fairness Score agar kedua pihak
                memahami hak, kewajiban, serta ketentuan Deposit sebelum
                menandatangani.
              </p>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-secondary-200 shadow-sm lg:col-span-6">
              <Image
                src="/images/smart_contract_image.png"
                alt="Dokumen kontrak sewa digital pada tablet"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-12 border-b border-secondary-200 bg-white px-4 py-16 md:px-12 lg:grid-cols-12 xl:px-16">
            <div className="relative order-2 aspect-[4/3] overflow-hidden rounded-xl border border-secondary-200 shadow-sm lg:order-1 lg:col-span-6">
              <Image
                src="/images/ai_inspection_image.png"
                alt="Dokumentasi kondisi properti menggunakan kamera smartphone"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="order-1 max-w-2xl lg:order-2 lg:col-span-6 lg:pl-8">
              <div className="mb-2 font-mono text-[11px] font-semibold tracking-widest text-secondary-600 uppercase">
                Dokumentasi Kondisi
              </div>
              <h2 className="mb-4 font-display text-2xl font-semibold text-primary-900 lg:text-3xl">
                Dokumentasi Kondisi Properti
              </h2>
              <p className="mb-6 text-base leading-relaxed text-secondary-600">
                Rekam foto kamar saat serah terima awal (Baseline Inspection)
                dan akhir masa sewa (Check-out Inspection) untuk membandingkan
                kondisi fisik properti secara objektif dan mencegah klaim
                sepihak.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: 4-Stage Protection Flow */}
        <section className="border-b border-secondary-200 bg-white px-4 py-16 md:px-12 xl:px-16">
          <div className="mb-8 max-w-xl">
            <h2 className="font-display text-2xl font-semibold text-primary-900 lg:text-3xl">
              Alur Perlindungan Sewa
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-secondary-600">
              Empat tahap terdokumentasi dari penandatanganan hingga
              pengembalian Deposit.
            </p>
          </div>
          <div className="grid grid-cols-1 border border-secondary-200 md:grid-cols-4">
            {PROTECTION_STAGES.map((stage, index) => (
              <div
                key={stage.step}
                className={`p-8 ${
                  index < PROTECTION_STAGES.length - 1
                    ? 'border-b border-secondary-200 md:border-r md:border-b-0'
                    : ''
                }`}
              >
                <div className="mb-4 font-mono text-[11px] font-semibold tracking-wider text-secondary-600 uppercase">
                  {stage.label}
                </div>
                <div className="mb-3 font-mono text-[32px] font-bold text-primary-900">
                  {stage.step}
                </div>
                <p className="text-xs leading-relaxed text-secondary-600">
                  {stage.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
