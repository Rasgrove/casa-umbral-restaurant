import Link from 'next/link';
import { siteConfig } from '@/site.config';
import { BIZ_TZ } from '@/lib/time';

export function Footer() {
  const currentYear = new Intl.DateTimeFormat('en-US', {
    timeZone: BIZ_TZ,
    year: 'numeric',
  }).format(new Date());

  return (
    <footer className="border-t border-ink/15 bg-paper text-ink py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2 max-w-md">
            <p className="heading-6 text-ink">{siteConfig.name}</p>
            <p className="body-6 text-stone">
              {siteConfig.tagline} · {siteConfig.location.neighborhood},{' '}
              {siteConfig.location.city}.
            </p>
            <p className="caption-2 text-stone/90">
              {siteConfig.demo.footerNotice}
            </p>
          </div>

          <nav
            aria-label="Enlaces del pie de página"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            <a
              href="#menu"
              className="inline-flex min-h-[44px] items-center body-5 text-ink hover:text-ember transition-colors duration-200"
            >
              Menú
            </a>
            <a
              href="#reservas"
              className="inline-flex min-h-[44px] items-center body-5 text-ink hover:text-ember transition-colors duration-200"
            >
              Reservas
            </a>
            <Link
              href="/reserva/gestionar"
              className="inline-flex min-h-[44px] items-center body-5 text-ink hover:text-ember transition-colors duration-200"
            >
              Gestionar reserva
            </Link>
            <Link
              href="/admin"
              className="inline-flex min-h-[44px] items-center body-5 text-stone hover:text-ember transition-colors duration-200"
            >
              Admin
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="caption-2 text-stone">
            © {currentYear} {siteConfig.name}. {siteConfig.demo.notice}
          </p>
          <p className="caption-4 tabular-nums text-stone">
            Horario: martes a domingo
          </p>
        </div>
      </div>
    </footer>
  );
}
