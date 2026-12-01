import Image from 'next/image';
import { siteConfig } from '@/site.config';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

const AMBIENTE_BLUR_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAADCAIAAAA7ljmRAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAMklEQVR4nAEnANj/AN/Txsy9r1pKOJKNfwDYz7+Qfl86LBh0a1gAqJSMRDo5KR4jUEJCHw5M6W0eQecAAAAASUVORK5CYII=';

export function Ambientes() {
  const { salon, terraza } = siteConfig.capacity.areas;

  const spaces = [
    {
      id: 'salon',
      title: salon.label,
      tables: salon.tables,
      seats: salon.seats,
      image: '/images/salon-principal.jpg',
      alt: 'Salón principal de Casa Umbral con arcos de piedra y mesas de madera cálida',
      description:
        'Resguardado bajo arcos de piedra y luz tenue, pensado para encuentros pausados, almuerzos ejecutivos y cenas íntimas.',
    },
    {
      id: 'terraza',
      title: terraza.label,
      tables: terraza.tables,
      seats: terraza.seats,
      image: '/images/terraza.jpg',
      alt: 'Terraza interior de Casa Umbral con muros de piedra, vegetación andina e iluminación cálida',
      description:
        'Patio abierto con vegetación andina, abrigo nocturno y atmósfera relajada para disfrutar la tarde o la noche paceña.',
    },
  ];

  return (
    <section
      id="ambientes"
      aria-labelledby="ambientes-heading"
      className="bg-paper-warm text-ink py-20 sm:py-24 scroll-mt-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col gap-4 border-b border-ink/15 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="caption-3 tabular-nums tracking-[0.2em] text-stone">
                  06
                </span>
                <span className="h-px w-10 bg-brass/60" aria-hidden="true" />
                <span className="caption-4 uppercase tracking-[0.18em] text-stone">
                  Los espacios
                </span>
              </div>
              <h2 id="ambientes-heading" className="heading-2 text-ink">
                Dos ambientes para elegir
              </h2>
            </div>

            <p className="body-6 text-stone max-w-md tabular-nums">
              Capacidad total de {siteConfig.capacity.totalTables} mesas para{' '}
              {siteConfig.capacity.totalSeats} comensales entre interior y aire libre.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {spaces.map((space, index) => (
            <ScrollReveal key={space.id} delayMs={index * 80}>
              <article className="flex flex-col space-y-5">
                <div className="rounded-t-full border border-brass/35 p-2.5">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-full border border-ink/12 bg-paper-warm">
                    <Image
                      src={space.image}
                      alt={space.alt}
                      fill
                      loading="lazy"
                      placeholder="blur"
                      blurDataURL={AMBIENTE_BLUR_DATA_URL}
                      sizes="(max-width: 768px) 92vw, 45vw"
                      className="object-cover"
                    />
                  </div>
                </div>

                <div className="space-y-2 px-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="heading-4 text-ink">{space.title}</h3>
                    <span className="caption-1 tabular-nums text-ember">
                      {space.tables} mesas · {space.seats} personas
                    </span>
                  </div>
                  <p className="body-3 text-stone">{space.description}</p>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
