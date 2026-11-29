'use client';

import { useState } from 'react';
import { siteConfig } from '@/site.config';
import { whatsappContactUrl } from '@/lib/whatsapp';
import { Button } from '@/components/ui/Button';

function isConfiguredUrl(value: string): boolean {
  return value.startsWith('http://') || value.startsWith('https://');
}

export function LocationContact() {
  const [mapLoaded, setMapLoaded] = useState(false);

  const hasDirectionsUrl = isConfiguredUrl(siteConfig.location.mapsDirectionsUrl);
  const directionsHref = hasDirectionsUrl
    ? siteConfig.location.mapsDirectionsUrl
    : 'https://www.google.com/maps/search/?api=1&query=Sopocachi,+La+Paz,+Bolivia';

  const mapEmbedSrc = isConfiguredUrl(siteConfig.location.mapEmbedUrl)
    ? siteConfig.location.mapEmbedUrl
    : 'https://www.openstreetmap.org/export/embed.html?bbox=-68.1365%2C-16.5175%2C-68.1215%2C-16.5065&layer=mapnik';

  const whatsappDigits = siteConfig.contact.whatsappNumber.replace(/[^0-9]/g, '');
  const hasRealWhatsapp = whatsappDigits.length >= 8;
  const whatsappHref = whatsappContactUrl(
    hasRealWhatsapp ? whatsappDigits : '59100000000',
    'Hola Casa Umbral, quisiera hacer una consulta.'
  );

  return (
    <section
      id="ubicacion"
      aria-labelledby="ubicacion-heading"
      className="bg-night text-paper py-20 sm:py-24 scroll-mt-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="space-y-3 border-b border-paper/15 pb-6">
          <div className="flex items-center gap-3">
            <span className="caption-3 tabular-nums tracking-[0.2em] text-paper/75">
              07
            </span>
            <span className="h-px w-10 bg-brass/60" aria-hidden="true" />
            <span className="caption-4 uppercase tracking-[0.18em] text-paper/65">
              Visítanos
            </span>
          </div>
          <h2 id="ubicacion-heading" className="heading-2 text-paper">
            Ubicación, horarios y contacto
          </h2>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          {/* Información */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-2">
              <h3 className="caption-4 uppercase tracking-[0.16em] text-paper/75">
                Dirección
              </h3>
              <p className="title-2 text-paper">
                {siteConfig.location.streetAddress}
              </p>
              <p className="body-6 text-paper/70">
                {siteConfig.location.neighborhood}, {siteConfig.location.city},{' '}
                {siteConfig.location.country}
              </p>
            </div>

            <div className="space-y-3 border-t border-paper/15 pt-6">
              <h3 className="caption-4 uppercase tracking-[0.16em] text-paper/75">
                Horarios de atención
              </h3>
              <dl className="space-y-2 body-5 tabular-nums">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-paper/75">Martes a domingo (Almuerzo)</dt>
                  <dd className="text-paper font-medium">
                    {siteConfig.hours.lunch.opens} a {siteConfig.hours.lunch.closes}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-paper/75">Martes a domingo (Cena)</dt>
                  <dd className="text-paper font-medium">
                    {siteConfig.hours.dinner.opens} a {siteConfig.hours.dinner.closes}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-paper/75">Lunes</dt>
                  <dd className="text-paper/60">Cerrado</dd>
                </div>
              </dl>
              <p className="caption-2 text-paper/65 tabular-nums">
                Último ingreso para reservas: {siteConfig.hours.lunch.lastSeating} (almuerzo) y{' '}
                {siteConfig.hours.dinner.lastSeating} (cena).
              </p>
            </div>

            <div className="space-y-4 border-t border-paper/15 pt-6">
              <h3 className="caption-4 uppercase tracking-[0.16em] text-paper/75">
                Contacto directo
              </h3>
              <div className="space-y-1 body-6 text-paper/80">
                <p>Teléfono: {siteConfig.contact.phone}</p>
                <p>Correo: {siteConfig.contact.email}</p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-ember px-5 py-2.5 button-sm text-white transition-colors duration-300 hover:bg-ember/90"
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.7}
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      d="M10 2.5a7.5 7.5 0 00-6.5 11.2L2.5 17.5l3.9-1A7.5 7.5 0 1010 2.5z"
                      strokeLinejoin="round"
                    />
                    <path d="M7.5 7.8c.3-.5.7-.5 1-.2l.8 1c.2.2.1.5 0 .8l-.4.5c.4.8 1.2 1.6 2 2l.5-.4c.3-.1.6-.2.8 0l1 .8c.3.3.3.7-.2 1-.7.5-1.7.6-2.8 0-1.5-.8-2.7-2-3.5-3.5-.6-1.1-.5-2.1 0-2.8z" />
                  </svg>
                  <span>Escribir por WhatsApp</span>
                </a>

                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-paper/25 px-5 py-2.5 button-sm text-paper transition-colors duration-300 hover:bg-paper/10"
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.7}
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      d="M10 17.5s5.5-4.7 5.5-9.2a5.5 5.5 0 10-11 0c0 4.5 5.5 9.2 5.5 9.2z"
                      strokeLinejoin="round"
                    />
                    <circle cx="10" cy="8.3" r="1.8" />
                  </svg>
                  <span>Cómo llegar</span>
                </a>
              </div>
            </div>
          </div>

          {/* Mapa diferido (solo carga iframe al hacer clic) */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-paper/15 bg-night-soft">
              {mapLoaded ? (
                <div className="aspect-[16/10] w-full">
                  <iframe
                    src={mapEmbedSrc}
                    title={`Mapa de ubicación de ${siteConfig.name} en ${siteConfig.location.neighborhood}`}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              ) : (
                <div className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-4 p-8 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-brass/45 bg-night text-paper">
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.7}
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      <path
                        d="M10 17.5s5.5-4.7 5.5-9.2a5.5 5.5 0 10-11 0c0 4.5 5.5 9.2 5.5 9.2z"
                        strokeLinejoin="round"
                      />
                      <circle cx="10" cy="8.3" r="1.8" />
                    </svg>
                  </div>
                  <div className="space-y-1 max-w-md">
                    <p className="title-2 text-paper">
                      Mapa de {siteConfig.location.neighborhood}, {siteConfig.location.city}
                    </p>
                    <p className="body-6 text-paper/70">
                      El mapa interactivo se carga únicamente bajo solicitud para mantener la página ligera.
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => setMapLoaded(true)}
                    className="border-paper/40 text-paper hover:bg-paper/10"
                  >
                    Cargar mapa interactivo
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
