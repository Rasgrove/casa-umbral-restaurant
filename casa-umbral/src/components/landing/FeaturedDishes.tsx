import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { DishCard, type PublicDish } from './DishCard';

interface FeaturedDishesProps {
  dishes: PublicDish[];
}

export function FeaturedDishes({ dishes }: FeaturedDishesProps) {
  if (dishes.length === 0) {
    return null;
  }

  return (
    <section
      id="destacados"
      aria-labelledby="destacados-heading"
      className="bg-night text-paper py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-paper/15 pb-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="caption-3 tabular-nums tracking-[0.2em] text-paper/75">
                  03
                </span>
                <span className="h-px w-10 bg-brass/60" aria-hidden="true" />
                <span className="caption-4 uppercase tracking-[0.18em] text-paper/65">
                  De nuestra cocina
                </span>
              </div>
              <h2 id="destacados-heading" className="heading-2 text-paper">
                Especialidades de la casa
              </h2>
            </div>

            <a
              href="#menu"
              className="inline-flex min-h-[44px] items-center gap-2 button-sm text-paper underline decoration-brass/70 underline-offset-4 hover:text-paper/80 transition-colors duration-300"
            >
              <span>Explorar carta completa</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {dishes.slice(0, 4).map((dish, index) => (
            <ScrollReveal key={dish.id} delayMs={index * 60}>
              <DishCard dish={dish} tone="night" />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
