import { Plus, Building2 } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface QuickActionsCardProps {
  onAddPropertyClick: () => void;
}

export function QuickActionsCard({
  onAddPropertyClick,
}: QuickActionsCardProps) {
  return (
    <Card className="relative overflow-hidden rounded-xl border border-accent-100 bg-accent-50 p-6 shadow-sm">
      <button
        type="button"
        onClick={onAddPropertyClick}
        aria-label="Add property"
        className="absolute top-4 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-accent-500 text-primary-900 shadow-sm transition-colors hover:bg-accent-400"
      >
        <Plus className="h-5 w-5" aria-hidden="true" />
      </button>
      <h3 className="mb-6 text-base font-bold tracking-tight text-accent-800">
        Quick Actions
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={onAddPropertyClick}
          className="group flex flex-col items-center gap-3 rounded-lg border border-secondary-200 bg-white p-4 text-center transition-colors hover:border-accent-300"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-50 text-accent-700">
            <Building2 className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <span className="font-mono text-[10px] font-bold tracking-wider text-secondary-700 uppercase group-hover:text-primary-900">
            Add Property
          </span>
        </button>
      </div>
    </Card>
  );
}
