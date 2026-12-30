import dynamic from 'next/dynamic';

const PropertyInspectionForm = dynamic(
  () =>
    import('@/components/features/inspections/PropertyInspectionForm').then(
      (mod) => mod.PropertyInspectionForm
    ),
  {
    loading: () => (
      <output aria-live="polite" className="mx-auto block max-w-6xl space-y-6">
        <div className="bg-surface h-24 w-full animate-pulse rounded-2xl border border-border motion-reduce:animate-none" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
          <div className="bg-surface h-56 animate-pulse rounded-2xl border border-border motion-reduce:animate-none" />
          <div className="bg-surface h-72 animate-pulse rounded-2xl border border-border motion-reduce:animate-none" />
        </div>
        <span className="sr-only">Loading inspection form...</span>
      </output>
    ),
  }
);

interface InspectPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function PropertyInspectPage({
  params,
}: InspectPageProps) {
  const { id } = await params;

  return (
    <div className="min-h-screen p-6 md:p-12">
      <PropertyInspectionForm propertyId={id} />
    </div>
  );
}
