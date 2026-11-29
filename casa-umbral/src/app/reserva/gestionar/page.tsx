import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/site.config';
import { ManageReservationForm } from '@/components/reservas/ManageReservationForm';
import { Footer } from '@/components/landing/Footer';

export const metadata: Metadata = {
  title: 'Gestionar reserva',
  description: `Consulta o cancela tu reserva en ${siteConfig.name}.`,
  robots: { index: false, follow: false },
};

export default async function GestionarReservaPage({
  searchParams,
}: {
  searchParams: Promise<{ codigo?: string }>;
}) {
  const params = await searchParams;
  const initialCode = typeof params.codigo === 'string' ? params.codigo : '';

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <header className="border-b border-ink/12 bg-paper">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center heading-6 text-ink hover:text-ember transition-colors"
          >
            {siteConfig.name}
          </Link>
          <nav aria-label="Navegación secundaria">
            <Link
              href="/#reservas"
              className="inline-flex min-h-[44px] items-center button-sm text-ember hover:underline"
            >
              ← Volver al inicio
            </Link>
          </nav>
        </div>
      </header>

      <main id="contenido-principal" className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-8">
          <div className="space-y-3 border-b border-ink/12 pb-6">
            <p className="caption-4 uppercase tracking-[0.18em] text-stone">
              Autogestión de reservas
            </p>
            <h1 className="heading-2 text-ink">Gestionar tu reserva</h1>
            <p className="body-3 text-stone max-w-xl">
              Ingresa tu código de reserva y el número de celular registrado para consultar los detalles o cancelar hasta 2 horas antes del horario elegido.
            </p>
          </div>

          <ManageReservationForm initialCode={initialCode} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
