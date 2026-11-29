import Link from 'next/link';
import { siteConfig } from '@/site.config';
import { buttonVariants } from '@/components/ui/Button';

export default function NotFoundPage() {
  return (
    <main
      id="contenido-principal"
      className="flex flex-1 flex-col items-center justify-center bg-paper px-4 py-20 text-center text-ink"
    >
      <div className="max-w-md space-y-6">
        <div className="mx-auto flex h-16 w-12 items-center justify-center rounded-t-full border border-brass bg-paper-warm">
          <span className="caption-3 tabular-nums text-ember">404</span>
        </div>

        <div className="space-y-3">
          <h1 className="heading-2 text-ink">Página no encontrada</h1>
          <p className="body-3 text-stone">
            El enlace que visitaste no existe o cambió de dirección en {siteConfig.name}.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/" className={buttonVariants({ variant: 'primary', size: 'md' })}>
            Volver al inicio
          </Link>
          <Link
            href="/#reservas"
            className={buttonVariants({ variant: 'secondary', size: 'md' })}
          >
            Hacer una reserva
          </Link>
        </div>
      </div>
    </main>
  );
}

