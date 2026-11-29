import { siteConfig } from '@/site.config';

function isRealValue(value: string | undefined | null): value is string {
  if (!value) return false;
  return !value.includes('[PENDIENTE');
}

/**
 * Genera el esquema JSON-LD Restaurant desde site.config.ts.
 * Emite únicamente campos con datos reales (omite placeholders [PENDIENTE]).
 */
export function buildRestaurantJsonLd() {
  const baseUrl = siteConfig.url.replace(/\/$/, '');

  const address: Record<string, string> = {
    '@type': 'PostalAddress',
    addressLocality: siteConfig.location.city,
    addressCountry: 'BO',
  };

  if (isRealValue(siteConfig.location.streetAddress)) {
    address.streetAddress = siteConfig.location.streetAddress;
  }

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${baseUrl}/#restaurant`,
    name: siteConfig.name,
    url: `${baseUrl}/`,
    description: siteConfig.servesDescription,
    servesCuisine: [siteConfig.cuisine],
    priceRange: siteConfig.pricing.priceRangeLabel,
    acceptsReservations: true,
    hasMenu: `${baseUrl}/#menu`,
    image: [`${baseUrl}/opengraph-image`],
    address,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: siteConfig.hours.lunch.opens,
        closes: siteConfig.hours.lunch.closes,
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: siteConfig.hours.dinner.opens,
        closes: siteConfig.hours.dinner.closes,
      },
    ],
    potentialAction: {
      '@type': 'ReserveAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/#reservas`,
        inLanguage: 'es',
      },
      result: {
        '@type': 'Reservation',
        name: 'Reserva de mesa',
      },
    },
  };

  if (isRealValue(siteConfig.contact.phone)) {
    schema.telephone = siteConfig.contact.phone;
  }

  return schema;
}

