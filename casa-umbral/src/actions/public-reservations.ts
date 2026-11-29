'use server';

import 'server-only';

import { z } from 'zod/v4';
import { createAdminClient } from '@/lib/supabase/admin';
import { checkRateLimit } from '@/lib/rate-limit';
import {
  manageReservationSchema,
  reservationSchema,
  waitlistSchema,
} from '@/lib/validators/schemas';
import {
  BIZ_TZ,
  formatDateLaPaz,
  formatTimeLaPaz,
  isMondayClosed,
  laPazToUtc,
  weekdayLaPaz,
} from '@/lib/time';

export interface ActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface AvailableSlot {
  slotTime: string;
  timeLabel: string;
  tableId: number;
  tableCode: string;
  tableArea: 'salon' | 'terraza';
  tableCapacity: number;
}

export interface AlternativeDaySlots {
  date: string;
  dateLabel: string;
  service: 'almuerzo' | 'cena';
  slots: AvailableSlot[];
}

export interface CreatedReservationResult {
  id: number;
  code: string;
  status: string;
  assignedTableCode: string | null;
  assignedTableArea: 'salon' | 'terraza' | null;
  needsManualReview: boolean;
}

export interface PublicReservationDetails {
  code: string;
  guestName: string;
  partySize: number;
  service: 'almuerzo' | 'cena';
  startsAt: string;
  endsAt: string;
  dateLabel: string;
  timeLabel: string;
  status:
    | 'pendiente'
    | 'confirmada'
    | 'sentada'
    | 'finalizada'
    | 'cancelada'
    | 'no_presentado';
  areaPreference: 'salon' | 'terraza' | null;
  assignedTableArea: 'salon' | 'terraza' | null;
  notes: string | null;
  canCancel: boolean;
  changeCutoffMinutes: number;
}

const slotsQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida'),
  partySize: z.number().int().min(1, 'Mínimo 1 persona').max(12, 'Máximo 12 personas'),
  service: z.enum(['almuerzo', 'cena'], { error: 'Servicio inválido' }),
  areaPreference: z.enum(['salon', 'terraza']).nullable().optional(),
});

const changeReservationSchema = manageReservationSchema.extend({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido'),
  partySize: z.number().int().min(1, 'Mínimo 1 persona').max(12, 'Máximo 12 personas'),
  service: z.enum(['almuerzo', 'cena'], { error: 'Servicio inválido' }),
  slotTime: z.string().min(1, 'Seleccione un horario'),
  areaPreference: z.enum(['salon', 'terraza']).nullable().optional(),
  notes: z.string().max(300).optional(),
});

function getTodayLaPazString(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: BIZ_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function addDaysISO(isoDate: string, days: number): string {
  const base = new Date(`${isoDate}T12:00:00-04:00`);
  base.setUTCDate(base.getUTCDate() + days);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: BIZ_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(base);
}

function getFormValue(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

function parseStartsAt(date: string, slotTime: string): Date | null {
  const timeMatch = slotTime.match(/^(\d{2}:\d{2})(?::\d{2})?$/);
  if (timeMatch) {
    const parsed = laPazToUtc(date, timeMatch[1]);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const parsed = new Date(slotTime);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
}

async function querySlotsRpc(
  date: string,
  partySize: number,
  service: 'almuerzo' | 'cena',
  areaPreference: 'salon' | 'terraza' | null
): Promise<AvailableSlot[]> {
  const admin = createAdminClient();
  const { data, error } = await admin.rpc('get_available_slots', {
    p_date: date,
    p_party_size: partySize,
    p_service: service,
    p_area_preference: areaPreference,
  });

  if (error || !Array.isArray(data)) {
    return [];
  }

  return (
    data as Array<{
      slot_time: string;
      table_id: number;
      table_code: string;
      table_area: 'salon' | 'terraza';
      table_capacity: number;
    }>
  ).map((row) => ({
    slotTime: row.slot_time,
    timeLabel: formatTimeLaPaz(new Date(row.slot_time)),
    tableId: row.table_id,
    tableCode: row.table_code,
    tableArea: row.table_area,
    tableCapacity: row.table_capacity,
  }));
}

/**
 * Consulta horarios disponibles para una fecha, cantidad de personas y servicio.
 */
export async function getAvailableSlots(
  date: string,
  partySize: number,
  service: 'almuerzo' | 'cena',
  areaPreference?: 'salon' | 'terraza' | '' | null
): Promise<ActionResult<AvailableSlot[]>> {
  const normalizedArea = areaPreference ? areaPreference : null;
  const parsed = slotsQuerySchema.safeParse({
    date,
    partySize,
    service,
    areaPreference: normalizedArea,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Parámetros de búsqueda inválidos.',
    };
  }

  try {
    const slots = await querySlotsRpc(
      parsed.data.date,
      parsed.data.partySize,
      parsed.data.service,
      parsed.data.areaPreference ?? null
    );
    return { success: true, data: slots };
  } catch {
    return {
      success: false,
      error: 'No se pudieron consultar los horarios disponibles.',
    };
  }
}

/**
 * Devuelve alternativas del otro servicio ese día y los próximos 3 días abiertos con disponibilidad.
 */
export async function getAlternativeSlots(
  date: string,
  partySize: number,
  service: 'almuerzo' | 'cena',
  areaPreference?: 'salon' | 'terraza' | '' | null
): Promise<ActionResult<AlternativeDaySlots[]>> {
  const normalizedArea = areaPreference ? areaPreference : null;
  const parsed = slotsQuerySchema.safeParse({
    date,
    partySize,
    service,
    areaPreference: normalizedArea,
  });

  if (!parsed.success) {
    return { success: false, error: 'Parámetros inválidos.' };
  }

  try {
    const alternatives: AlternativeDaySlots[] = [];
    const otherService: 'almuerzo' | 'cena' =
      parsed.data.service === 'almuerzo' ? 'cena' : 'almuerzo';

    // 1. Otro servicio el mismo día
    const sameDayOther = await querySlotsRpc(
      parsed.data.date,
      parsed.data.partySize,
      otherService,
      parsed.data.areaPreference ?? null
    );
    if (sameDayOther.length > 0) {
      alternatives.push({
        date: parsed.data.date,
        dateLabel: formatDateLaPaz(laPazToUtc(parsed.data.date, '12:00')),
        service: otherService,
        slots: sameDayOther.slice(0, 4),
      });
    }

    // 2. Próximos 3 días abiertos con disponibilidad
    let cursor = parsed.data.date;
    let foundDays = 0;
    for (let i = 0; i < 10 && foundDays < 3; i++) {
      cursor = addDaysISO(cursor, 1);
      if (isMondayClosed(weekdayLaPaz(laPazToUtc(cursor, '12:00')))) {
        continue;
      }

      const daySlots = await querySlotsRpc(
        cursor,
        parsed.data.partySize,
        parsed.data.service,
        parsed.data.areaPreference ?? null
      );

      if (daySlots.length > 0) {
        alternatives.push({
          date: cursor,
          dateLabel: formatDateLaPaz(laPazToUtc(cursor, '12:00')),
          service: parsed.data.service,
          slots: daySlots.slice(0, 4),
        });
        foundDays += 1;
      }
    }

    return { success: true, data: alternatives };
  } catch {
    return { success: false, error: 'No se pudieron buscar fechas alternativas.' };
  }
}

/**
 * Crea una nueva reserva pública mediante la función transaccional de Postgres.
 */
export async function createReservation(
  formData: FormData | Record<string, unknown>
): Promise<ActionResult<CreatedReservationResult>> {
  const rl = await checkRateLimit('create_reservation', 10, 60_000);
  if (!rl.allowed) {
    return {
      success: false,
      error: 'Demasiados intentos en poco tiempo. Espera un minuto antes de volver a intentar.',
    };
  }

  const raw =
    formData instanceof FormData
      ? {
          date: getFormValue(formData, 'date'),
          partySize: Number(getFormValue(formData, 'partySize')),
          service: getFormValue(formData, 'service'),
          slotTime: getFormValue(formData, 'slotTime'),
          guestName: getFormValue(formData, 'guestName'),
          guestPhone: getFormValue(formData, 'guestPhone'),
          guestEmail: getFormValue(formData, 'guestEmail'),
          areaPreference: getFormValue(formData, 'areaPreference'),
          notes: getFormValue(formData, 'notes'),
          honeypot: getFormValue(formData, 'honeypot'),
          idempotencyKey: getFormValue(formData, 'idempotencyKey') || undefined,
        }
      : formData;

  const honeypotValue =
    typeof raw.honeypot === 'string' ? raw.honeypot.trim() : '';
  if (honeypotValue.length > 0) {
    return {
      success: false,
      error: 'No se pudo procesar la solicitud. Intente nuevamente.',
    };
  }

  const parsed = reservationSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Verifique los datos ingresados.',
    };
  }

  const startsAt = parseStartsAt(parsed.data.date, parsed.data.slotTime);
  if (!startsAt) {
    return {
      success: false,
      error: 'El horario seleccionado no es válido.',
    };
  }

  const idempotencyKey =
    typeof raw.idempotencyKey === 'string' && raw.idempotencyKey.trim().length > 0
      ? raw.idempotencyKey.trim().slice(0, 128)
      : crypto.randomUUID();

  try {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc('create_reservation', {
      p_guest_name: parsed.data.guestName.trim(),
      p_guest_phone: parsed.data.guestPhone,
      p_guest_email: parsed.data.guestEmail?.trim() || null,
      p_party_size: parsed.data.partySize,
      p_area_preference: parsed.data.areaPreference || null,
      p_service: parsed.data.service,
      p_starts_at: startsAt.toISOString(),
      p_notes: parsed.data.notes?.trim() || null,
      p_idempotency_key: idempotencyKey,
      p_channel: 'web',
      p_created_by: null,
    });

    if (error || !Array.isArray(data) || data.length === 0) {
      return {
        success: false,
        error: 'No se pudo completar la reserva. Intente nuevamente.',
      };
    }

    const result = data[0] as {
      reservation_id: number | null;
      reservation_code: string | null;
      reservation_status: string | null;
      assigned_table_code: string | null;
      assigned_table_area: 'salon' | 'terraza' | null;
      error_code: string | null;
      error_message: string | null;
    };

    if (result.error_code || !result.reservation_id || !result.reservation_code) {
      return {
        success: false,
        error:
          result.error_message ??
          'No se pudo completar la reserva en este horario.',
      };
    }

    return {
      success: true,
      data: {
        id: result.reservation_id,
        code: result.reservation_code,
        status: result.reservation_status ?? 'pendiente',
        assignedTableCode: result.assigned_table_code,
        assignedTableArea: result.assigned_table_area,
        needsManualReview: result.reservation_status === 'pendiente',
      },
    };
  } catch {
    return {
      success: false,
      error: 'No se pudo completar la reserva. Intente nuevamente.',
    };
  }
}

/**
 * Busca una reserva pública por código y celular (para /reserva/gestionar).
 */
export async function lookupReservation(
  code: string,
  phone: string
): Promise<ActionResult<PublicReservationDetails>> {
  const rl = await checkRateLimit('lookup_reservation', 20, 60_000);
  if (!rl.allowed) {
    return {
      success: false,
      error: 'Demasiadas consultas seguidas. Intenta nuevamente en un minuto.',
    };
  }

  const parsed = manageReservationSchema.safeParse({
    code: code.trim().toUpperCase(),
    phone: phone.trim(),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: 'No se encontró una reserva con los datos ingresados.',
    };
  }

  try {
    const admin = createAdminClient();

    const [{ data: reservation, error: resError }, { data: settings }] =
      await Promise.all([
        admin
          .from('reservations')
          .select(
            `
            code,
            guest_name,
            party_size,
            service,
            starts_at,
            ends_at,
            status,
            area_preference,
            notes,
            reservation_tables (
              active,
              dining_tables ( area )
            )
          `
          )
          .eq('code', parsed.data.code)
          .eq('guest_phone', parsed.data.phone)
          .maybeSingle(),
        admin
          .from('settings')
          .select('change_cutoff_minutes')
          .eq('id', 1)
          .maybeSingle(),
      ]);

    if (resError || !reservation) {
      return {
        success: false,
        error: 'No se encontró una reserva con los datos ingresados.',
      };
    }

    const changeCutoffMinutes = settings?.change_cutoff_minutes ?? 120;
    const startsAtDate = new Date(reservation.starts_at);
    const cutoffDeadline = Date.now() + changeCutoffMinutes * 60 * 1000;
    const isCancellableStatus =
      reservation.status === 'pendiente' || reservation.status === 'confirmada';

    const activeTables = (
      (reservation.reservation_tables as Array<{
        active: boolean;
        dining_tables:
          | { area: 'salon' | 'terraza' }
          | Array<{ area: 'salon' | 'terraza' }>
          | null;
      }> | null) ?? []
    ).filter((rt) => rt.active);

    const firstTable = activeTables[0]?.dining_tables;
    const assignedTableArea = Array.isArray(firstTable)
      ? (firstTable[0]?.area ?? null)
      : (firstTable?.area ?? null);

    return {
      success: true,
      data: {
        code: reservation.code,
        guestName: reservation.guest_name,
        partySize: reservation.party_size,
        service: reservation.service as 'almuerzo' | 'cena',
        startsAt: reservation.starts_at,
        endsAt: reservation.ends_at,
        dateLabel: formatDateLaPaz(startsAtDate),
        timeLabel: formatTimeLaPaz(startsAtDate),
        status: reservation.status as PublicReservationDetails['status'],
        areaPreference: reservation.area_preference as
          | 'salon'
          | 'terraza'
          | null,
        assignedTableArea,
        notes: reservation.notes,
        canCancel: isCancellableStatus && startsAtDate.getTime() >= cutoffDeadline,
        changeCutoffMinutes,
      },
    };
  } catch {
    return {
      success: false,
      error: 'No se pudo consultar la reserva. Intente nuevamente.',
    };
  }
}

/**
 * Modifica fecha, horario, personas o área de una reserva existente (hasta 2 h antes).
 */
export async function changeReservation(input: {
  code: string;
  phone: string;
  date: string;
  partySize: number;
  service: 'almuerzo' | 'cena';
  slotTime: string;
  areaPreference?: 'salon' | 'terraza' | null;
  notes?: string;
}): Promise<
  ActionResult<{
    newStatus: string;
    assignedTableCode: string | null;
    assignedTableArea: 'salon' | 'terraza' | null;
  }>
> {
  const rl = await checkRateLimit('change_reservation', 10, 60_000);
  if (!rl.allowed) {
    return {
      success: false,
      error: 'Demasiados intentos en poco tiempo. Espera un minuto.',
    };
  }

  const parsed = changeReservationSchema.safeParse({
    ...input,
    code: input.code.trim().toUpperCase(),
    phone: input.phone.trim(),
    areaPreference: input.areaPreference || null,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos inválidos para el cambio.',
    };
  }

  const startsAt = parseStartsAt(parsed.data.date, parsed.data.slotTime);
  if (!startsAt) {
    return { success: false, error: 'El horario seleccionado no es válido.' };
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc('change_reservation', {
      p_code: parsed.data.code,
      p_phone: parsed.data.phone,
      p_starts_at: startsAt.toISOString(),
      p_party_size: parsed.data.partySize,
      p_service: parsed.data.service,
      p_area_preference: parsed.data.areaPreference ?? null,
      p_notes: parsed.data.notes?.trim() || null,
    });

    if (error || !Array.isArray(data) || data.length === 0) {
      return {
        success: false,
        error: 'No se pudo modificar la reserva. Intente nuevamente.',
      };
    }

    const result = data[0] as {
      success: boolean;
      new_status: string | null;
      assigned_table_code: string | null;
      assigned_table_area: 'salon' | 'terraza' | null;
      error_message: string | null;
    };

    if (!result.success) {
      return {
        success: false,
        error: result.error_message ?? 'No se pudo modificar la reserva.',
      };
    }

    return {
      success: true,
      data: {
        newStatus: result.new_status ?? 'confirmada',
        assignedTableCode: result.assigned_table_code,
        assignedTableArea: result.assigned_table_area,
      },
    };
  } catch {
    return {
      success: false,
      error: 'No se pudo modificar la reserva. Intente nuevamente.',
    };
  }
}

/**
 * Cancela una reserva pública validando código, celular y ventana de anticipación.
 */
export async function cancelReservation(
  code: string,
  phone: string
): Promise<ActionResult> {
  const rl = await checkRateLimit('cancel_reservation', 10, 60_000);
  if (!rl.allowed) {
    return {
      success: false,
      error: 'Demasiados intentos en poco tiempo. Espera un minuto.',
    };
  }

  const parsed = manageReservationSchema.safeParse({
    code: code.trim().toUpperCase(),
    phone: phone.trim(),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: 'No se encontró una reserva con los datos ingresados.',
    };
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc('cancel_reservation', {
      p_code: parsed.data.code,
      p_phone: parsed.data.phone,
    });

    if (error || !Array.isArray(data) || data.length === 0) {
      return {
        success: false,
        error: 'No se pudo cancelar la reserva. Intente nuevamente.',
      };
    }

    const result = data[0] as { success: boolean; error_message: string | null };
    if (!result.success) {
      return {
        success: false,
        error:
          result.error_message ?? 'No se pudo cancelar la reserva en este momento.',
      };
    }

    return { success: true };
  } catch {
    return {
      success: false,
      error: 'No se pudo cancelar la reserva. Intente nuevamente.',
    };
  }
}

/**
 * Registra un interesado en la lista de espera cuando no hay mesas disponibles.
 */
export async function joinWaitlist(
  formData: FormData | Record<string, unknown>
): Promise<ActionResult<{ id: number }>> {
  const rl = await checkRateLimit('join_waitlist', 10, 60_000);
  if (!rl.allowed) {
    return {
      success: false,
      error: 'Demasiados intentos en poco tiempo. Espera un minuto.',
    };
  }

  const raw =
    formData instanceof FormData
      ? {
          name: getFormValue(formData, 'name'),
          phone: getFormValue(formData, 'phone'),
          partySize: Number(getFormValue(formData, 'partySize')),
          date: getFormValue(formData, 'date'),
          preferredTime: getFormValue(formData, 'preferredTime') || undefined,
          notes: getFormValue(formData, 'notes') || undefined,
          honeypot: getFormValue(formData, 'honeypot'),
        }
      : formData;

  const honeypotValue =
    typeof raw.honeypot === 'string' ? raw.honeypot.trim() : '';
  if (honeypotValue.length > 0) {
    return {
      success: false,
      error: 'No se pudo procesar la solicitud. Intente nuevamente.',
    };
  }

  const parsed = waitlistSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Verifique los datos ingresados.',
    };
  }

  const todayStr = getTodayLaPazString();
  if (parsed.data.date < todayStr) {
    return {
      success: false,
      error: 'La fecha debe ser igual o posterior a hoy.',
    };
  }

  const targetDateUtc = laPazToUtc(parsed.data.date, '12:00');
  if (isMondayClosed(weekdayLaPaz(targetDateUtc))) {
    return {
      success: false,
      error: 'El restaurante permanece cerrado los lunes.',
    };
  }

  let preferredTime: string | null = null;
  if (parsed.data.preferredTime && parsed.data.preferredTime.trim().length > 0) {
    const timeTrimmed = parsed.data.preferredTime.trim();
    if (!/^\d{2}:\d{2}(:\d{2})?$/.test(timeTrimmed)) {
      return {
        success: false,
        error: 'El horario preferido debe tener formato HH:MM.',
      };
    }
    preferredTime = timeTrimmed.slice(0, 5);
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from('waitlist')
      .insert({
        name: parsed.data.name.trim(),
        phone_e164: parsed.data.phone,
        party_size: parsed.data.partySize,
        date: parsed.data.date,
        preferred_time: preferredTime,
        notes: parsed.data.notes?.trim() || null,
        status: 'activa',
      })
      .select('id')
      .single();

    if (error || !data) {
      return {
        success: false,
        error: 'No se pudo registrar en la lista de espera.',
      };
    }

    return { success: true, data: { id: data.id } };
  } catch {
    return {
      success: false,
      error: 'No se pudo registrar en la lista de espera.',
    };
  }
}
