import type { Metadata } from 'next';
import { siteConfig } from '@/site.config';
import { getCachedPublicMenu } from '@/lib/menu-data';
import { buildRestaurantJsonLd } from '@/lib/seo/jsonld';
import { Navbar } from '@/components/landing/Navbar';
import { Hero } from '@/components/landing/Hero';
import { Presentation } from '@/components/landing/Presentation';
import { TaglineReveal } from '@/components/landing/TaglineReveal';
import { FeaturedDishes } from '@/components/landing/FeaturedDishes';
import { MenuSection } from '@/components/landing/MenuSection';
import { Ambientes } from '@/components/landing/Ambientes';
import { LocationContact } from '@/components/landing/LocationContact';
import { Footer } from '@/components/landing/Footer';
import { DeferredReservationWizard } from '@/components/reservas/DeferredReservationWizard';

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

export default async function HomePage() {
  const categories = await getCachedPublicMenu();
  const allDishes = categories.flatMap((c) => c.dishes);
  const featured = allDishes.filter((d) => d.isFeatured).slice(0, 4);
  const featuredDishes = featured.length > 0 ? featured : allDishes.slice(0, 4);

  const jsonLd = buildRestaurantJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />

      <main id="contenido-principal" className="flex-1">
        <Hero />

        <Presentation />

        <TaglineReveal />

        <FeaturedDishes dishes={featuredDishes} />

        <MenuSection categories={categories} />

        {/* Sección 05: Reservas */}
        <section
          id="reservas"
          aria-labelledby="reservas-heading"
          className="bg-night text-paper py-20 sm:py-24 scroll-mt-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col gap-4 border-b border-paper/15 pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="caption-3 tabular-nums tracking-[0.2em] text-paper/75">
                    05
                  </span>
                  <span className="h-px w-10 bg-brass/60" aria-hidden="true" />
                  <span className="caption-4 uppercase tracking-[0.18em] text-paper/65">
                    Mesa en línea
                  </span>
                </div>
                <h2 id="reservas-heading" className="heading-2 text-paper">
                  Reserva tu mesa
                </h2>
              </div>

              <p className="body-6 text-paper/75 max-w-md">
                Disponibilidad real por mesa, ambiente y horario. Confirmación inmediata hasta {siteConfig.reservation.manualConfirmOver} personas; grupos de hasta {siteConfig.reservation.maxPartyOnline} personas sujetos a confirmación manual.
              </p>
            </div>

            <DeferredReservationWizard />
          </div>
        </section>

        <Ambientes />

        <LocationContact />
      </main>

      <Footer />
    </>
  );
}
