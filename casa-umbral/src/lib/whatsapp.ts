import { siteConfig } from '@/site.config';

/**
 * Genera URL de WhatsApp con mensaje pre-llenado.
 * Abre el chat con el restaurante — no envía automáticamente.
 */
export function whatsappReservationUrl(params: {
  code: string;
  date: string;
  time: string;
  partySize: number;
  guestName: string;
}): string {
  const { code, date, time, partySize, guestName } = params;
  const message = [
    `Hola, soy ${guestName}.`,
    `Mi reserva: ${code}`,
    `Fecha: ${date}`,
    `Hora: ${time}`,
    `Personas: ${partySize}`,
  ].join('\n');

  const number = siteConfig.contact.whatsappNumber.replace(/[^0-9]/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** URL de WhatsApp para contactar al restaurante desde el panel (con celular del cliente). */
export function whatsappContactUrl(phone: string, message?: string): string {
  const number = phone.replace(/[^0-9]/g, '');
  const url = `https://wa.me/${number}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}

