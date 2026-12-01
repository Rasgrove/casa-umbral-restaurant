'use client';

import { useEffect, useState } from 'react';
import { DishCard, type PublicDish } from './DishCard';

export interface PublicMenuCategory {
  id: number;
  name: string;
  slug: string;
  dishes: PublicDish[];
}

interface MenuSectionProps {
  categories: PublicMenuCategory[];
}

export function MenuSection({ categories }: MenuSectionProps) {
  const nonEmptyCategories = categories.filter((c) => c.dishes.length > 0);
  const [activeSlug, setActiveSlug] = useState<string>(
    nonEmptyCategories[0]?.slug ?? ''
  );

  useEffect(() => {
    if (nonEmptyCategories.length === 0) return;

    const elements = nonEmptyCategories
      .map((cat) => document.getElementById(`categoria-${cat.slug}`))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const slug = entry.target.id.replace(/^categoria-/, '');
            setActiveSlug(slug);
          }
        }
      },
      {
        rootMargin: '-25% 0px -60% 0px',
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [nonEmptyCategories]);

  return (
    <section
      id="menu"
      aria-labelledby="menu-heading"
      className="bg-paper text-ink py-20 sm:py-24 scroll-mt-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="space-y-3 pb-6 border-b border-ink/15">
          <div className="flex items-center gap-3">
            <span className="caption-3 tabular-nums tracking-[0.2em] text-ember">
              04
            </span>
            <span className="h-px w-10 bg-brass/60" aria-hidden="true" />
            <span className="caption-4 uppercase tracking-[0.18em] text-stone">
              La carta
            </span>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="menu-heading" className="heading-2 text-ink">
              Menú de temporada
            </h2>
            <p className="body-6 text-stone max-w-md">
              Precios expresados en bolivianos (Bs). Disponibilidad actualizada diariamente según cocina.
            </p>
          </div>
        </div>

        {nonEmptyCategories.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-ink/12 bg-white p-8 text-center">
            <p className="title-2 text-ink">La carta se está actualizando</p>
            <p className="mt-2 body-6 text-stone">
              Consulte nuestras sugerencias del día directamente al reservar o en salón.
            </p>
          </div>
        ) : (
          <>
            {/* Navegación sticky horizontal en móvil */}
            <nav
              aria-label="Categorías del menú"
              className="sticky top-[78px] z-20 -mx-4 mt-4 border-b border-ink/12 bg-paper px-4 py-3 sm:mx-0 sm:px-0"
            >
              <ul className="flex items-center gap-2 overflow-x-auto pb-1">
                {nonEmptyCategories.map((cat) => {
                  const isActive = activeSlug === cat.slug;
                  return (
                    <li key={cat.id} className="shrink-0">
                      <a
                        href={`#categoria-${cat.slug}`}
                        onClick={() => setActiveSlug(cat.slug)}
                        aria-current={isActive ? 'true' : undefined}
                        className={`inline-flex min-h-[44px] items-center rounded-full border px-4 py-2 button-sm whitespace-nowrap transition-colors duration-300 ease-[var(--ease-umbral)] ${
                          isActive
                            ? 'border-ember bg-ember text-white'
                            : 'border-ink/15 bg-paper-warm text-ink hover:border-ember/50 hover:text-ember'
                        }`}
                      >
                        {cat.name}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Listado por categoría */}
            <div className="mt-12 space-y-16">
              {nonEmptyCategories.map((category) => (
                <section
                  key={category.id}
                  id={`categoria-${category.slug}`}
                  aria-labelledby={`heading-cat-${category.slug}`}
                  className="scroll-mt-40"
                >
                  <div className="mb-6 flex items-baseline justify-between border-b border-ink/12 pb-3">
                    <h3
                      id={`heading-cat-${category.slug}`}
                      className="heading-4 text-ink"
                    >
                      {category.name}
                    </h3>
                    <span className="caption-2 tabular-nums text-stone">
                      {category.dishes.length}{' '}
                      {category.dishes.length === 1 ? 'plato' : 'platos'}
                    </span>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {category.dishes.map((dish) => (
                      <DishCard key={dish.id} dish={dish} tone="paper" headingAs="h4" />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
