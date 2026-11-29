/**
 * Utilidades de zona horaria — Casa Umbral opera en America/La_Paz (UTC−4, sin DST).
 * Prohibido usar new Date() para reglas de negocio; siempre usar estas funciones.
 */

export const BIZ_TZ = 'America/La_Paz';

/** Devuelve la fecha/hora actual en La Paz como string ISO. */
export function nowLaPaz(): Date {
  return new Date(
    new Date().toLocaleString('en-US', { timeZone: BIZ_TZ })
  );
}

/** Convierte un Date UTC a la representación local de La Paz. */
export function toLaPaz(date: Date): Date {
  return new Date(
    date.toLocaleString('en-US', { timeZone: BIZ_TZ })
  );
}

/** Obtiene el día ISO de la semana (1=lunes, 7=domingo) en La Paz. */
export function weekdayLaPaz(date: Date): number {
  const lp = toLaPaz(date);
  const day = lp.getDay(); // 0=dom
  return day === 0 ? 7 : day;
}

/** Formatea una hora como "HH:MM" en La Paz. */
export function formatTimeLaPaz(date: Date): string {
  return date.toLocaleTimeString('es-BO', {
    timeZone: BIZ_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/** Formatea una fecha como "martes 15 de enero" en La Paz. */
export function formatDateLaPaz(date: Date): string {
  return date.toLocaleDateString('es-BO', {
    timeZone: BIZ_TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

/** Verifica si un día ISO (1-7) es lunes (cerrado). */
export function isMondayClosed(isoWeekday: number): boolean {
  return isoWeekday === 1;
}

/** Crea un Date UTC a partir de fecha + hora en La Paz (ej. "2024-03-15" + "12:00"). */
export function laPazToUtc(dateStr: string, timeStr: string): Date {
  // Construir como si fuera La Paz, luego ajustar
  const dtString = `${dateStr}T${timeStr}:00`;
  // La Paz es siempre UTC-4
  return new Date(`${dtString}-04:00`);
}

