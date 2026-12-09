import Link from 'next/link';
import { Building2, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-secondary-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-secondary-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
          <Building2 className="h-6 w-6" />
        </div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary-600">
          404 Not Found
        </p>
        <h1 className="mt-1 text-2xl font-bold text-secondary-900">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-secondary-600">
          The page you requested does not exist or may have moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
          >
            <Home className="h-4 w-4" /> Back Home
          </Link>
          <Link
            href="/properties"
            className="inline-flex items-center gap-2 rounded-xl border border-secondary-200 bg-white px-4 py-2.5 text-sm font-semibold text-secondary-700 transition-colors hover:bg-secondary-50"
          >
            <Search className="h-4 w-4" /> Browse Properties
          </Link>
        </div>
      </div>
    </main>
  );
}
