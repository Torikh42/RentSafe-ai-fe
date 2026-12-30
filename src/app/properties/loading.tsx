import { Navbar } from '@/components/navbar';

const SKELETON_ROWS = ['row-1', 'row-2', 'row-3', 'row-4'];

export default function PropertiesLoading() {
  return (
    <main className="flex min-h-screen flex-col bg-secondary-50 font-sans text-primary-900 antialiased">
      <Navbar />

      <div className="mx-auto w-full max-w-7xl flex-grow px-4 py-16 md:px-12 xl:px-16">
        <div className="mb-12 grid grid-cols-12 gap-8">
          <div className="col-span-12 md:col-span-10 md:col-start-2">
            <div className="h-12 w-72 animate-pulse rounded bg-secondary-200 motion-reduce:animate-none" />
          </div>
        </div>

        <div className="mb-10 grid grid-cols-12 gap-8">
          <div className="col-span-12 md:col-span-10 md:col-start-2">
            <div className="h-14 w-full animate-pulse rounded border border-secondary-200 bg-white motion-reduce:animate-none" />
          </div>
        </div>

        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 space-y-6 md:col-span-10 md:col-start-2">
            {SKELETON_ROWS.map((rowKey) => (
              <div
                key={rowKey}
                className="flex flex-col gap-6 border-t border-secondary-300 py-8 md:flex-row md:items-center"
              >
                <div className="h-32 w-full shrink-0 animate-pulse rounded bg-secondary-200 motion-reduce:animate-none md:w-48" />
                <div className="flex-1 space-y-3">
                  <div className="h-6 w-56 animate-pulse rounded bg-secondary-200 motion-reduce:animate-none" />
                  <div className="h-4 w-72 animate-pulse rounded bg-secondary-200 motion-reduce:animate-none" />
                </div>
                <div className="h-10 w-28 animate-pulse rounded bg-secondary-200 motion-reduce:animate-none" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
