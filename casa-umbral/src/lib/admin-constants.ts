import { BIZ_TZ } from '@/lib/time';
import type {
  ReservationChannel,
  ReservationStatus,
  WaitlistStatus,
} from '@/actions/admin-reservations';
import type {
  DerivedTableStatus,
  FloorStatus,
  TableArea,
} from '@/actions/admin-tables';
import type { DishAvailability } from '@/actions/admin-menu';
import type { StaffRole } from '@/lib/auth/guards';

/** Fecha actual en America/La_Paz en formato YYYY-MM-DD. */
export function getTodayLaPazISO(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: BIZ_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/** Mes actual en America/La_Paz en formato YYYY-MM. */
export function getCurrentMonthLaPaz(): string {
  return getTodayLaPazISO().slice(0, 7);
}

/** Verifica si una marca de tiempo ISO aún no finalizó respecto al instante actual. */
export function isTimestampActiveOrFuture(iso: string): boolean {
  return new Date(iso).getTime() >= Date.now();
}

/** Convierte ISO timestamp a YYYY-MM-DD en La Paz. */
export function getLaPazDateKey(iso: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: BIZ_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso));
}

/** Convierte ISO timestamp a HH:MM (24h) en La Paz. */
export function getLaPazTimeHHMM(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: BIZ_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}

/** Formatea fecha YYYY-MM-DD o ISO a "vie 27 nov" en español. */
export function formatDateShortBo(input: string): string {
  const date = input.length === 10 ? new Date(`${input}T12:00:00-04:00`) : new Date(input);
  return new Intl.DateTimeFormat('es-BO', {
    timeZone: BIZ_TZ,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date);
}

/** Formatea fecha completa "viernes 27 de noviembre de 2026". */
export function formatDateLongBo(input: string): string {
  const date = input.length === 10 ? new Date(`${input}T12:00:00-04:00`) : new Date(input);
  return new Intl.DateTimeFormat('es-BO', {
    timeZone: BIZ_TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/** Formatea fecha y hora "27/11/2026 19:30" en La Paz. */
export function formatDateTimeBo(iso: string): string {
  return new Intl.DateTimeFormat('es-BO', {
    timeZone: BIZ_TZ,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}

/** Construye la URL pública de la foto de un plato en Supabase Storage. */
export function getDishPhotoUrl(photoPath: string | null): string | null {
  if (!photoPath) return null;
  if (photoPath.startsWith('http://') || photoPath.startsWith('https://') || photoPath.startsWith('/')) {
    return photoPath;
  }
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return null;
  return `${baseUrl}/storage/v1/object/public/dish-photos/${photoPath}`;
}

/** Formatea monto en Bolivianos. */
export function formatBs(amount: number): string {
  return `Bs ${amount.toFixed(2).replace(/\.00$/, '')}`;
}

export const AREA_LABELS: Record<TableArea, string> = {
  salon: 'Salón principal',
  terraza: 'Terraza',
};

export const SERVICE_LABELS: Record<'almuerzo' | 'cena', string> = {
  almuerzo: 'Almuerzo',
  cena: 'Cena',
};

export const CHANNEL_LABELS: Record<ReservationChannel, string> = {
  web: 'Web',
  whatsapp: 'WhatsApp',
  telefono: 'Teléfono',
  instagram: 'Instagram',
  presencial: 'Presencial',
};

export const ROLE_LABELS: Record<StaffRole, string> = {
  admin_general: 'Administrador general',
  admin_menu_reservas: 'Admin. menú y reservas',
};

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  sentada: 'Sentada',
  finalizada: 'Finalizada',
  cancelada: 'Cancelada',
  no_presentado: 'No presentado',
};

export const FLOOR_STATUS_LABELS: Record<FloorStatus, string> = {
  libre: 'Libre',
  ocupada: 'Ocupada',
  pendiente_preparacion: 'Por preparar',
};

export const DERIVED_TABLE_STATUS_LABELS: Record<DerivedTableStatus, string> = {
  libre: 'Libre',
  reservada: 'Reservada',
  ocupada: 'Ocupada',
  pendiente_preparacion: 'Por preparar',
  fuera_de_servicio: 'Fuera de servicio',
};

export const DISH_AVAILABILITY_LABELS: Record<DishAvailability, string> = {
  disponible: 'Disponible',
  agotado_hoy: 'Agotado hoy',
  no_disponible_temporalmente: 'No disponible',
};

export const WAITLIST_STATUS_LABELS: Record<WaitlistStatus, string> = {
  activa: 'Activa',
  contactada: 'Contactada',
  convertida: 'Convertida',
  descartada: 'Descartada',
};
