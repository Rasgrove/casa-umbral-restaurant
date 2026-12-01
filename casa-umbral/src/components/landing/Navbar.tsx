'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { siteConfig } from '@/site.config';
import { buttonVariants } from '@/components/ui/Button';

const NAV_LINKS = [
  { href: '#menu', label: 'Menú' },
  { href: '#ambientes', label: 'Ambientes' },
  { href: '#ubicacion', label: 'Ubicación' },
  { href: '/reserva/gestionar', label: 'Gestionar reserva', isRoute: true },
] as const;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="fixed inset-x-0 top-4 z-40 px-4">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 rounded-full border border-ink/15 bg-paper/90 px-4 py-2 shadow-sm backdrop-blur-md sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-ink hover:text-ember transition-colors duration-300 ease-[var(--ease-umbral)]"
        >
          <span
            aria-hidden="true"
            className="inline-block h-4 w-3 rounded-t-full border border-brass bg-ember/15"
          />
          <span>{siteConfig.name}</span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) =>
            'isRoute' in item && item.isRoute ? (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[44px] items-center rounded-full px-3.5 title-4 text-stone hover:text-ink transition-colors duration-300 ease-[var(--ease-umbral)]"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[44px] items-center rounded-full px-3.5 title-4 text-stone hover:text-ink transition-colors duration-300 ease-[var(--ease-umbral)]"
              >
                {item.label}
              </a>
            )
          )}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="#reservas"
            className={`${buttonVariants({ variant: 'primary', size: 'sm' })} rounded-full`}
          >
            Hacer una reserva
          </a>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-1.5 rounded-full border border-ink/15 bg-white text-ink md:hidden"
          >
            <span
              className={`h-0.5 w-5 bg-current transition-transform duration-300 ease-[var(--ease-umbral)] ${
                menuOpen ? 'translate-y-1 rotate-45' : ''
              }`}
            />
            <span
              className={`h-0.5 w-5 bg-current transition-transform duration-300 ease-[var(--ease-umbral)] ${
                menuOpen ? '-translate-y-1 -rotate-45' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Menú móvil de pantalla completa */}
      {menuOpen ? (
        <div
          id="mobile-nav-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-paper px-6 py-8 md:hidden"
        >
          <div className="flex items-center justify-between border-b border-ink/12 pb-4">
            <span className="heading-6 text-ink">{siteConfig.name}</span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Cerrar menú"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-ink/15 text-ink"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <nav aria-label="Menú móvil" className="flex flex-col gap-3 py-8">
            <a
              href="#menu"
              onClick={() => setMenuOpen(false)}
              style={{ transitionDelay: '60ms' }}
              className="min-h-[48px] flex items-center heading-3 text-ink hover:text-ember transition-colors duration-300"
            >
              Ver menú
            </a>
            <a
              href="#reservas"
              onClick={() => setMenuOpen(false)}
              style={{ transitionDelay: '120ms' }}
              className="min-h-[48px] flex items-center heading-3 text-ember"
            >
              Hacer una reserva
            </a>
            <a
              href="#ambientes"
              onClick={() => setMenuOpen(false)}
              style={{ transitionDelay: '180ms' }}
              className="min-h-[48px] flex items-center heading-3 text-ink hover:text-ember transition-colors duration-300"
            >
              Ambientes
            </a>
            <a
              href="#ubicacion"
              onClick={() => setMenuOpen(false)}
              style={{ transitionDelay: '240ms' }}
              className="min-h-[48px] flex items-center heading-3 text-ink hover:text-ember transition-colors duration-300"
            >
              Ubicación y horarios
            </a>
            <Link
              href="/reserva/gestionar"
              onClick={() => setMenuOpen(false)}
              style={{ transitionDelay: '300ms' }}
              className="min-h-[48px] flex items-center heading-3 text-stone hover:text-ink transition-colors duration-300"
            >
              Gestionar reserva
            </Link>
          </nav>

          <div className="border-t border-ink/12 pt-4 caption-2 text-stone">
            <p>{siteConfig.location.neighborhood}, {siteConfig.location.city}</p>
            <p className="mt-1 tabular-nums">
              Martes a domingo · Almuerzo {siteConfig.hours.lunch.opens} a {siteConfig.hours.lunch.closes} · Cena {siteConfig.hours.dinner.opens} a {siteConfig.hours.dinner.closes}
            </p>
          </div>
        </div>
      ) : null}
    </header>
  );
}

