import Image from 'next/image';
import { siteConfig } from '@/site.config';
import { buttonVariants } from '@/components/ui/Button';

const HERO_BLUR_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAMAAAAECAIAAADETxJQAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAM0lEQVR4nAEoANf/APHo4NjJw8K8rwDf0MXAsZ1+cGIAnYeDXEtATjcmAM/Kvt7Xzw2tpeoIFQ/J7N4AAAAASUVORK5CYII=';

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="bg-paper text-ink pt-24 pb-20 sm:pt-28 sm:pb-24 lg:pt-32 lg:pb-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-brass" aria-hidden="true" />
              <span className="caption-4 uppercase tracking-[0.2em] text-stone">
                {siteConfig.location.neighborhood} · {siteConfig.location.city}
              </span>
            </div>

            <h1 id="hero-heading" className="heading-1 max-w-[680px] bg-gradient-to-r from-[#211C18] from-30% to-[#6B6157] bg-clip-text text-transparent">
              {siteConfig.name}
            </h1>

            <p className="title-1 text-stone max-w-[680px] leading-relaxed text-pretty">
              {siteConfig.tagline} que honra los ingredientes de altura, el fuego lento y la mesa compartida.
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
              <a
                href="#reservas"
                className={buttonVariants({ variant: 'primary', size: 'lg' })}
              >
                Hacer una reserva
              </a>
              <a
                href="#menu"
                className={buttonVariants({ variant: 'secondary', size: 'lg' })}
              >
                Ver menú
              </a>
            </div>

            <div className="border-t border-ink/12 pt-5 flex flex-wrap items-center gap-x-6 gap-y-2 caption-2 text-stone">
              <span>Martes a domingo</span>
              <span aria-hidden="true" className="text-stone">·</span>
              <span className="tabular-nums">
                Almuerzo {siteConfig.hours.lunch.opens} a {siteConfig.hours.lunch.closes}
              </span>
              <span aria-hidden="true" className="text-stone">·</span>
              <span className="tabular-nums">
                Cena {siteConfig.hours.dinner.opens} a {siteConfig.hours.dinner.closes}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="mx-auto max-w-md rounded-t-full border border-brass/45 p-3">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-full border border-ink/12 bg-paper-warm">
                <Image
                  src="/images/hero-umbral.jpg"
                  alt="Portal de piedra cálida y mesa dispuesta en Casa Umbral, Sopocachi"
                  fill
                  priority
                  placeholder="blur"
                  blurDataURL={HERO_BLUR_DATA_URL}
                  sizes="(max-width: 1024px) 92vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
