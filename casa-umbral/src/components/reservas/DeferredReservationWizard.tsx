'use client';

import dynamic from 'next/dynamic';

const ReservationWizardLazy = dynamic(
  () => import('./ReservationWizard').then((mod) => mod.ReservationWizard),
  {
    ssr: false,
    loading: () => (
      <div
        aria-busy="true"
        aria-label="Cargando asistente de reservas"
        className="rounded-2xl border border-ink/15 bg-paper p-6 sm:p-8 space-y-6"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className="h-11 rounded-lg bg-paper-warm animate-pulse"
            />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="h-20 rounded-xl bg-paper-warm animate-pulse" />
          <div className="h-20 rounded-xl bg-paper-warm animate-pulse" />
        </div>
        <div className="h-12 rounded-xl bg-paper-warm animate-pulse" />
      </div>
    ),
  }
);

export function DeferredReservationWizard() {
  return <ReservationWizardLazy />;
}

