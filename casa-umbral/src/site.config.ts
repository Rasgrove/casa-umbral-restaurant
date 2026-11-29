/**
 * Configuración central del restaurante Casa Umbral.
 * Datos duros marcados con [PENDIENTE: …] deben ser completados por el cliente.
 * Los precios y platos de demostración están marcados en seed.sql.
 */

export const siteConfig = {
  name: 'Casa Umbral',
  tagline: 'Cocina contemporánea boliviana',
  description:
    'Cocina contemporánea boliviana en Sopocachi, La Paz: lomo de llama, trucha y risottos de quinua. Mira el menú y reserva tu mesa en línea.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://casaumbral.bo',

  location: {
    neighborhood: 'Sopocachi',
    city: 'La Paz',
    country: 'Bolivia',
    streetAddress: '[PENDIENTE: dirección exacta, Sopocachi]',
    mapEmbedUrl: '[PENDIENTE: URL del iframe de Google Maps]',
    mapsDirectionsUrl: '[PENDIENTE: enlace de Google Maps para "Cómo llegar"]',
  },

  contact: {
    phone: '[PENDIENTE: +591 X XXX XXXX]',
    phoneDisplay: '[PENDIENTE: celular]',
    whatsappNumber: '[PENDIENTE: 591XXXXXXXX]',
    email: '[PENDIENTE: correo]',
    instagram: '[PENDIENTE: @casaumbral]',
    facebook: '[PENDIENTE: URL]',
  },

  hours: {
    closed: [1], // Lunes = 1 (ISO weekday)
    lunch: { opens: '12:00', closes: '15:30', lastSeating: '14:30' },
    dinner: { opens: '19:00', closes: '23:00', lastSeating: '22:00' },
  },

  capacity: {
    totalTables: 38,
    totalSeats: 116,
    areas: {
      salon: { label: 'Salón principal', tables: 22, seats: 66 },
      terraza: { label: 'Terraza', tables: 16, seats: 50 },
    },
  },

  pricing: {
    currency: 'Bs',
    averageRange: { min: 120, max: 180 },
    priceRangeLabel: 'Bs 120 a Bs 180 por persona',
  },

  reservation: {
    minAdvanceMinutes: 120,
    maxAdvanceDays: 60,
    arrivalToleranceMinutes: 15,
    changeCutoffMinutes: 120,
    maxPartyOnline: 12,
    manualConfirmOver: 6,
    turnMinutes: { lunch: 105, dinner: 120 },
    prepMinutes: 15,
    slotInterval: 30,
  },

  cuisine: 'Boliviana contemporánea',
  servesDescription:
    'Casa Umbral ofrece cocina contemporánea boliviana: combina ingredientes locales con preparaciones de inspiración internacional. Entre sus especialidades están el lomo de llama, la trucha, los risottos de quinua y los postres con productos bolivianos.',
  ambientDescription:
    'Tiene un ambiente cálido y elegante, un salón principal y una terraza. Atiende principalmente parejas, familias pequeñas, grupos de amigos, profesionales y turistas.',

  seo: {
    title: 'Casa Umbral | Restaurante en Sopocachi, La Paz',
    ogImage: '/opengraph-image',
    locale: 'es_BO',
    indexing: process.env.INDEXING === 'on',
  },

  demo: {
    notice:
      'Casa Umbral es un restaurante ficticio. Los datos, precios y procesos de este caso son referenciales.',
    footerNotice: 'Sitio de demostración — restaurante ficticio',
  },
} as const;

export type SiteConfig = typeof siteConfig;

