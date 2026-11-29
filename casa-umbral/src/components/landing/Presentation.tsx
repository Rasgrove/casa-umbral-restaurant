import { siteConfig } from '@/site.config';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

export function Presentation() {
  return (
    <section
      id="presentacion"
      aria-labelledby="presentacion-heading"
      className="bg-night text-paper py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <span className="caption-3 tabular-nums tracking-[0.2em] text-paper/75">
                  01
                </span>
                <span className="h-px w-10 bg-brass/60" aria-hidden="true" />
                <span className="caption-4 uppercase tracking-[0.18em] text-paper/65">
                  El umbral
                </span>
              </div>
              <h2
                id="presentacion-heading"
                className="heading-3 text-paper max-w-[340px]"
              >
                Mesa andina, pulso contemporáneo
              </h2>
            </div>

            <div className="lg:col-span-8 space-y-6 border-t border-paper/15 pt-6 lg:border-t-0 lg:pt-0">
              <p className="title-1 text-paper/95 text-pretty leading-relaxed">
                {siteConfig.servesDescription}
              </p>
              <p className="body-3 text-paper/75 max-w-2xl">
                {siteConfig.ambientDescription}
              </p>

              <dl className="grid grid-cols-1 gap-6 border-t border-paper/15 pt-6 sm:grid-cols-3">
                <div>
                  <dt className="caption-4 uppercase tracking-[0.16em] text-paper/70">
                    Cocina
                  </dt>
                  <dd className="mt-1 title-3 text-paper">
                    {siteConfig.cuisine}
                  </dd>
                </div>
                <div>
                  <dt className="caption-4 uppercase tracking-[0.16em] text-paper/70">
                    Referencia por persona
                  </dt>
                  <dd className="mt-1 title-3 tabular-nums text-paper">
                    {siteConfig.pricing.priceRangeLabel}
                  </dd>
                </div>
                <div>
                  <dt className="caption-4 uppercase tracking-[0.16em] text-paper/70">
                    Ubicación
                  </dt>
                  <dd className="mt-1 title-3 text-paper">
                    {siteConfig.location.neighborhood}, {siteConfig.location.city}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
