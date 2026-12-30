import { CheckCircle2, Circle } from 'lucide-react';
import { EscrowDetail } from '@/types/escrow';

interface EscrowTimelineProps {
  escrow: EscrowDetail;
  formatDate: (date: string) => string;
}

export function EscrowTimeline({ escrow, formatDate }: EscrowTimelineProps) {
  const steps = [
    {
      label: 'Escrow Created',
      description: 'Waiting for tenant to make payment.',
      completed: true,
      date: escrow.createdAt,
    },
    {
      label: 'Payment Secured',
      description: 'Funds are securely held by Midtrans in the escrow account.',
      completed: escrow.status !== 'pending',
      date: escrow.paidAt,
    },
    {
      label: 'Property Inspection',
      description: 'Check-in and check-out inspections.',
      completed: ['released', 'refunded'].includes(escrow.status),
      date: null,
    },
    {
      label: 'Funds Distributed',
      description:
        escrow.status === 'refunded'
          ? 'Funds refunded to tenant.'
          : 'Funds released to landlord.',
      completed: ['released', 'refunded'].includes(escrow.status),
      date: escrow.releasedAt,
    },
  ];

  return (
    <div className="mt-6 rounded-2xl border border-secondary-100 bg-white p-6 shadow-sm">
      <h3 className="mb-6 text-lg font-bold text-secondary-900">
        Escrow Timeline
      </h3>
      <div className="relative ml-3 space-y-8 border-l-2 border-secondary-100 pb-4">
        {steps.map((step) => {
          return (
            <div key={step.label} className="relative pl-8">
              <div className="absolute top-1 -left-[11px]">
                {step.completed ? (
                  <div className="rounded-full bg-white">
                    <CheckCircle2 className="h-5 w-5 bg-white text-primary-500" />
                  </div>
                ) : (
                  <div className="rounded-full bg-white">
                    <Circle className="h-5 w-5 fill-white text-secondary-300" />
                  </div>
                )}
              </div>
              <div className="flex flex-col">
                <h4
                  className={`text-sm font-bold ${step.completed ? 'text-secondary-900' : 'text-secondary-600'}`}
                >
                  {step.label}
                </h4>
                <p className="mt-1 text-sm text-secondary-600">
                  {step.description}
                </p>
                {step.date && (
                  <p className="mt-2 text-xs font-semibold text-secondary-600">
                    {formatDate(step.date)}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
