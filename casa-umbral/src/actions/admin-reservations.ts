'use server';

import 'server-only';

import { revalidatePath } from 'next/cache';
import { z } from 'zod/v4';
import { requireAdmin, requireAuth } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import { normalizePhone } from '@/lib/phone';
import { formatTimeLaPaz, isMondayClosed, laPazToUtc, weekdayLaPaz } from '@/lib/time';

export type ReservationStatus =
  | 'pendiente'
  | 'confirmada'
  | 'sentada'
  | 'finalizada'
  | 'cancelada'
  | 'no_presentado';

export type ReservationChannel =
  | 'web'
  | 'whatsapp'
  | 'telefono'
  | 'instagram'
  | 'presencial';

export type WaitlistStatus =
  | 'activa'
  | 'contactada'
  | 'convertida'
  | 'descartada';

export interface AdminActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface AssignedTableSummary {
  tableId: number;
  code: string;
  area: 'salon' | 'terraza';
  capacity: number;
  active: boolean;
}

export interface AdminReservationItem {
  id: number;
  code: string;
  customerId: number | null;
  guestName: string;
  guestPhone: string;
  guestEmail: string | null;
  partySize: number;
  areaPreference: 'salon' | 'terraza' | null;
  service: 'almuerzo' | 'cena';
  startsAt: string;
  endsAt: string;
  status: ReservationStatus;
  channel: ReservationChannel;
  notes: string | null;
  needsManualReview: boolean;
  createdAt: string;
  assignedTable: AssignedTableSummary | null;
  assignedTables: AssignedTableSummary[];
}

export interface ReservationEventItem {
  id: number;
  oldStatus: string | null;
  newStatus: string;
  changedBy: string | null;
  notes: string | null;
  createdAt: string;
}

export interface AdminReservationDetail extends AdminReservationItem {
  events: ReservationEventItem[];
}

export interface WaitlistItem {
  id: number;
  name: string;
  phoneE164: string;
  partySize: number;
  date: string;
  preferredTime: string | null;
  notes: string | null;
  status: WaitlistStatus;
  createdAt: string;
}

const filtersSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z
    .enum([
      'pendiente',
      'confirmada',
      'sentada',
      'finalizada',
      'cancelada',
      'no_presentado',
    ])
    .optional(),
  service: z.enum(['almuerzo', 'cena']).optional(),
  search: z.string().max(100).optional(),
});

const transitionSchema = z.object({
  id: z.number().int().positive(),
  newStatus: z.enum([
    'pendiente',
    'confirmada',
    'sentada',
    'finalizada',
    'cancelada',
    'no_presentado',
  ]),
  notes: z.string().max(300).optional(),
  tableId: z.number().int().positive().optional(),
});

const manualReservationSchema = z.object({
  guestName: z.string().min(2, 'Nombre requerido').max(100),
  guestPhone: z
    .string()
    .min(8, 'Celular requerido')
    .transform((val) => normalizePhone(val))
    .refine((val): val is string => val !== null, {
      message: 'Número de celular inválido',
    }),
  guestEmail: z.string().email('Correo inválido').optional().or(z.literal('')),
  partySize: z.number().int().min(1).max(20),
  areaPreference: z.enum(['salon', 'terraza']).optional().or(z.literal('')),
  service: z.enum(['almuerzo', 'cena']),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Hora inválida'),
  channel: z.enum(['whatsapp', 'telefono', 'instagram', 'presencial']),
  notes: z.string().max(300).optional().or(z.literal('')),
  tableId: z.number().int().positive().optional(),
  seatImmediately: z.boolean().optional(),
});

const waitlistStatusSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(['activa', 'contactada', 'convertida', 'descartada']),
});

function sanitizePostgrestSearch(term: string): string {
  return term.replace(/[,()\\*%_]/g, '').trim();
}

function addOneDay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  return next.toISOString().slice(0, 10);
}

interface RawReservationRow {
  id: number;
  code: string;
  customer_id: number | null;
  guest_name: string;
  guest_phone: string;
  guest_email: string | null;
  party_size: number;
  area_preference: 'salon' | 'terraza' | null;
  service: 'almuerzo' | 'cena';
  starts_at: string;
  ends_at: string;
  status: ReservationStatus;
  channel: ReservationChannel;
  notes: string | null;
  needs_manual_review: boolean;
  created_at: string;
  reservation_tables?: Array<{
    table_id: number;
    active: boolean;
    dining_tables:
      | { id: number; code: string; area: 'salon' | 'terraza'; capacity: number }
      | Array<{ id: number; code: string; area: 'salon' | 'terraza'; capacity: number }>
      | null;
  }> | null;
}

function mapReservationRow(row: RawReservationRow): AdminReservationItem {
  const relations = row.reservation_tables ?? [];
  const activeRelations = relations.filter((r) => r.active);
  const effectiveRelations =
    activeRelations.length > 0 ? activeRelations : relations;

  const mappedTables: AssignedTableSummary[] = [];
  for (const rel of effectiveRelations) {
    const rawTable = rel.dining_tables;
    const tableObj = Array.isArray(rawTable) ? rawTable[0] ?? null : rawTable ?? null;
    if (!tableObj) continue;
    mappedTables.push({
      tableId: tableObj.id,
      code: tableObj.code,
      area: tableObj.area,
      capacity: tableObj.capacity,
      active: rel.active,
    });
  }

  return {
    id: row.id,
    code: row.code,
    customerId: row.customer_id,
    guestName: row.guest_name,
    guestPhone: row.guest_phone,
    guestEmail: row.guest_email,
    partySize: row.party_size,
    areaPreference: row.area_preference,
    service: row.service,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    status: row.status,
    channel: row.channel,
    notes: row.notes,
    needsManualReview: row.needs_manual_review,
    createdAt: row.created_at,
    assignedTable: mappedTables[0] ?? null,
    assignedTables: mappedTables,
  };
}

/**
 * Lista reservas con filtros opcionales de fecha, estado, servicio y búsqueda.
 */
export async function getReservations(
  filters: {
    date?: string;
    status?: ReservationStatus;
    service?: 'almuerzo' | 'cena';
    search?: string;
  } = {}
): Promise<AdminActionResult<AdminReservationItem[]>> {
  await requireAuth();

  const parsed = filtersSchema.safeParse(filters);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Filtros de búsqueda inválidos.',
    };
  }

  try {
    const admin = createAdminClient();
    let query = admin
      .from('reservations')
      .select(
        `
        id,
        code,
        customer_id,
        guest_name,
        guest_phone,
        guest_email,
        party_size,
        area_preference,
        service,
        starts_at,
        ends_at,
        status,
        channel,
        notes,
        needs_manual_review,
        created_at,
        reservation_tables (
          table_id,
          active,
          dining_tables ( id, code, area, capacity )
        )
      `
      )
      .order('starts_at', { ascending: true });

    if (parsed.data.date) {
      const startUtc = laPazToUtc(parsed.data.date, '00:00').toISOString();
      const endUtc = laPazToUtc(addOneDay(parsed.data.date), '00:00').toISOString();
      query = query.gte('starts_at', startUtc).lt('starts_at', endUtc);
    }

    if (parsed.data.status) {
      query = query.eq('status', parsed.data.status);
    }

    if (parsed.data.service) {
      query = query.eq('service', parsed.data.service);
    }

    if (parsed.data.search) {
      const clean = sanitizePostgrestSearch(parsed.data.search);
      if (clean.length > 0) {
        query = query.or(
          `code.ilike.%${clean}%,guest_name.ilike.%${clean}%,guest_phone.ilike.%${clean}%`
        );
      }
    }

    const { data, error } = await query;
    if (error) {
      return {
        success: false,
        error: 'Error al cargar las reservas.',
      };
    }

    const items = ((data ?? []) as unknown as RawReservationRow[]).map(
      mapReservationRow
    );
    return { success: true, data: items };
  } catch {
    return {
      success: false,
      error: 'Error al cargar las reservas.',
    };
  }
}

/**
 * Obtiene el detalle completo de una reserva incluyendo historial de eventos y mesa asignada.
 */
export async function getReservationById(
  id: number
): Promise<AdminActionResult<AdminReservationDetail>> {
  await requireAuth();

  const parsedId = z.number().int().positive().safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: 'ID de reserva inválido.' };
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from('reservations')
      .select(
        `
        id,
        code,
        customer_id,
        guest_name,
        guest_phone,
        guest_email,
        party_size,
        area_preference,
        service,
        starts_at,
        ends_at,
        status,
        channel,
        notes,
        needs_manual_review,
        created_at,
        reservation_tables (
          table_id,
          active,
          dining_tables ( id, code, area, capacity )
        ),
        reservation_events (
          id,
          old_status,
          new_status,
          changed_by,
          notes,
          created_at
        )
      `
      )
      .eq('id', parsedId.data)
      .maybeSingle();

    if (error || !data) {
      return { success: false, error: 'Reserva no encontrada.' };
    }

    const base = mapReservationRow(data as unknown as RawReservationRow);
    const rawEvents = (
      (data.reservation_events as Array<{
        id: number;
        old_status: string | null;
        new_status: string;
        changed_by: string | null;
        notes: string | null;
        created_at: string;
      }> | null) ?? []
    ).sort((a, b) => a.created_at.localeCompare(b.created_at));

    return {
      success: true,
      data: {
        ...base,
        events: rawEvents.map((ev) => ({
          id: ev.id,
          oldStatus: ev.old_status,
          newStatus: ev.new_status,
          changedBy: ev.changed_by,
          notes: ev.notes,
          createdAt: ev.created_at,
        })),
      },
    };
  } catch {
    return { success: false, error: 'Error al obtener la reserva.' };
  }
}

/**
 * Cambia el estado de una reserva mediante la función transaccional transition_reservation.
 */
export async function transitionReservation(
  id: number,
  newStatus: ReservationStatus,
  notes?: string,
  tableId?: number
): Promise<AdminActionResult> {
  const staff = await requireAuth();

  const parsed = transitionSchema.safeParse({ id, newStatus, notes, tableId });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos de transición inválidos.',
    };
  }

  try {
    const admin = createAdminClient();

    // Obtener reserva actual y mesa asignada para asegurar coherencia en mesa y floor_status
    const { data: currentRes, error: fetchError } = await admin
      .from('reservations')
      .select(
        `
        id,
        starts_at,
        ends_at,
        service,
        reservation_tables ( table_id, active )
      `
      )
      .eq('id', parsed.data.id)
      .maybeSingle();

    if (fetchError || !currentRes) {
      return { success: false, error: 'Reserva no encontrada.' };
    }

    const activeAssignment = (
      (currentRes.reservation_tables as Array<{
        table_id: number;
        active: boolean;
      }> | null) ?? []
    ).find((rt) => rt.active);

    let effectiveTableId = parsed.data.tableId ?? activeAssignment?.table_id ?? null;

    // Si se confirma o sienta una reserva sin mesa asignada aún y el admin eligió una mesa
    if (
      (parsed.data.newStatus === 'confirmada' ||
        parsed.data.newStatus === 'sentada') &&
      parsed.data.tableId &&
      !activeAssignment
    ) {
      const startsAtDate = new Date(currentRes.starts_at);
      const weekday = weekdayLaPaz(startsAtDate);
      const { data: period } = await admin
        .from('service_periods')
        .select('prep_minutes')
        .eq('weekday', weekday)
        .eq('kind', currentRes.service)
        .maybeSingle();

      const prepMinutes = period?.prep_minutes ?? 15;
      const occupiedUntil = new Date(
        new Date(currentRes.ends_at).getTime() + prepMinutes * 60 * 1000
      );

      const { error: assignError } = await admin
        .from('reservation_tables')
        .insert({
          reservation_id: currentRes.id,
          table_id: parsed.data.tableId,
          occupied_during: `[${currentRes.starts_at},${occupiedUntil.toISOString()})`,
          active: true,
        });

      if (assignError) {
        if (assignError.code === '23P01') {
          return {
            success: false,
            error: 'La mesa seleccionada ya está ocupada en ese horario.',
          };
        }
        return {
          success: false,
          error: 'No se pudo asignar la mesa seleccionada.',
        };
      }

      effectiveTableId = parsed.data.tableId;
    }

    const { data, error } = await admin.rpc('transition_reservation', {
      p_reservation_id: parsed.data.id,
      p_new_status: parsed.data.newStatus,
      p_changed_by: staff.user_id,
      p_notes: parsed.data.notes?.trim() || null,
      p_table_id: effectiveTableId,
    });

    if (error || !Array.isArray(data) || data.length === 0) {
      return {
        success: false,
        error: 'No se pudo actualizar el estado de la reserva.',
      };
    }

    const result = data[0] as { success: boolean; error_message: string | null };
    if (!result.success) {
      return {
        success: false,
        error: result.error_message ?? 'Transición de estado no permitida.',
      };
    }

    if (parsed.data.newStatus === 'confirmada') {
      await admin
        .from('reservations')
        .update({ needs_manual_review: false, updated_at: new Date().toISOString() })
        .eq('id', parsed.data.id);
    }

    revalidatePath('/admin');
    revalidatePath('/admin/reservas');
    revalidatePath('/admin/mesas');

    return { success: true };
  } catch {
    return {
      success: false,
      error: 'No se pudo actualizar el estado de la reserva.',
    };
  }
}

/**
 * Une o asigna una o varias mesas a una reserva (solo Administrador general).
 * Protegido por la restricción de exclusión anti-solape de Postgres.
 */
export async function assignTablesToReservation(
  reservationId: number,
  tableIds: number[]
): Promise<AdminActionResult> {
  const staff = await requireAdmin();

  const parsed = z
    .object({
      reservationId: z.number().int().positive(),
      tableIds: z.array(z.number().int().positive()).min(1, 'Selecciona al menos una mesa'),
    })
    .safeParse({ reservationId, tableIds: Array.from(new Set(tableIds)) });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos inválidos para unir mesas.',
    };
  }

  try {
    const admin = createAdminClient();
    const { data: resRow, error: resError } = await admin
      .from('reservations')
      .select('id, status, service, starts_at, ends_at')
      .eq('id', parsed.data.reservationId)
      .maybeSingle();

    if (resError || !resRow) {
      return { success: false, error: 'Reserva no encontrada.' };
    }

    if (!['pendiente', 'confirmada', 'sentada'].includes(resRow.status)) {
      return {
        success: false,
        error: 'Solo se pueden asignar mesas a reservas activas.',
      };
    }

    const { data: selectedTables, error: tablesErr } = await admin
      .from('dining_tables')
      .select('id, code, area, is_active')
      .in('id', parsed.data.tableIds);

    if (
      tablesErr ||
      !selectedTables ||
      selectedTables.length !== parsed.data.tableIds.length
    ) {
      return { success: false, error: 'Una o más mesas no son válidas.' };
    }

    if (selectedTables.some((t) => !t.is_active)) {
      return { success: false, error: 'No se pueden asignar mesas deshabilitadas.' };
    }

    const weekday = weekdayLaPaz(new Date(resRow.starts_at));
    const { data: period } = await admin
      .from('service_periods')
      .select('prep_minutes')
      .eq('weekday', weekday)
      .eq('kind', resRow.service)
      .maybeSingle();

    const prepMinutes = period?.prep_minutes ?? 15;
    const occupiedUntil = new Date(
      new Date(resRow.ends_at).getTime() + prepMinutes * 60 * 1000
    );
    const occupiedRange = `[${resRow.starts_at},${occupiedUntil.toISOString()})`;

    // Verificar bloqueos vigentes en las mesas elegidas
    const { data: blocks } = await admin
      .from('blocks')
      .select('scope, area, table_id')
      .overlaps('during', occupiedRange);

    const hasBlocked = selectedTables.some((t) =>
      (blocks ?? []).some(
        (b) =>
          b.scope === 'restaurante' ||
          (b.scope === 'area' && b.area === t.area) ||
          (b.scope === 'mesa' && b.table_id === t.id)
      )
    );

    if (hasBlocked) {
      return {
        success: false,
        error: 'Al menos una de las mesas elegidas tiene un bloqueo en ese horario.',
      };
    }

    // Guardar asignaciones previas por si hay que revertir ante colisión
    const { data: prevAssignments } = await admin
      .from('reservation_tables')
      .select('table_id, occupied_during, active')
      .eq('reservation_id', resRow.id)
      .eq('active', true);

    await admin
      .from('reservation_tables')
      .update({ active: false })
      .eq('reservation_id', resRow.id);

    const rowsToUpsert = parsed.data.tableIds.map((tableId) => ({
      reservation_id: resRow.id,
      table_id: tableId,
      occupied_during: occupiedRange,
      active: true,
    }));

    const { error: upsertErr } = await admin
      .from('reservation_tables')
      .upsert(rowsToUpsert, { onConflict: 'reservation_id,table_id' });

    if (upsertErr) {
      // Restaurar asignaciones previas
      if (prevAssignments && prevAssignments.length > 0) {
        await admin.from('reservation_tables').upsert(
          prevAssignments.map((p) => ({
            reservation_id: resRow.id,
            table_id: p.table_id,
            occupied_during: p.occupied_during,
            active: true,
          })),
          { onConflict: 'reservation_id,table_id' }
        );
      }

      return {
        success: false,
        error:
          upsertErr.code === '23P01'
            ? 'Alguna de las mesas elegidas ya está ocupada en ese horario.'
            : 'No se pudieron asignar las mesas seleccionadas.',
      };
    }

    const codesLabel = selectedTables
      .map((t) => t.code)
      .sort()
      .join(' + ');

    const nextStatus = resRow.status === 'pendiente' ? 'confirmada' : resRow.status;

    await admin
      .from('reservations')
      .update({
        status: nextStatus,
        needs_manual_review: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', resRow.id);

    if (nextStatus === 'sentada') {
      const removedTableIds = (prevAssignments ?? [])
        .map((p) => p.table_id)
        .filter((id) => !parsed.data.tableIds.includes(id));

      if (removedTableIds.length > 0) {
        await admin
          .from('dining_tables')
          .update({ floor_status: 'libre' })
          .in('id', removedTableIds);
      }

      await admin
        .from('dining_tables')
        .update({ floor_status: 'ocupada' })
        .in('id', parsed.data.tableIds);
    }

    await admin.from('reservation_events').insert({
      reservation_id: resRow.id,
      old_status: resRow.status,
      new_status: nextStatus,
      changed_by: staff.user_id,
      notes:
        selectedTables.length > 1
          ? `Mesas unidas por encargado: ${codesLabel}`
          : `Mesa asignada manualmente: ${codesLabel}`,
    });

    revalidatePath('/admin');
    revalidatePath('/admin/reservas');
    revalidatePath('/admin/mesas');

    return { success: true };
  } catch {
    return {
      success: false,
      error: 'Error inesperado al asignar las mesas.',
    };
  }
}

/**
 * Crea una reserva manual para walk-ins (presencial) o canales directos (WhatsApp, teléfono, Instagram).
 */
export async function createManualReservation(data: {
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  partySize: number;
  areaPreference?: 'salon' | 'terraza' | '';
  service: 'almuerzo' | 'cena';
  date: string;
  time: string;
  channel: 'whatsapp' | 'telefono' | 'instagram' | 'presencial';
  notes?: string;
  tableId?: number;
  seatImmediately?: boolean;
}): Promise<
  AdminActionResult<{
    id: number;
    code: string;
    status: ReservationStatus;
    warning?: string;
  }>
> {
  const staff = await requireAuth();

  const parsed = manualReservationSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos de reserva inválidos.',
    };
  }

  const startsAt = laPazToUtc(parsed.data.date, parsed.data.time);
  if (Number.isNaN(startsAt.getTime())) {
    return { success: false, error: 'Fecha u hora inválida.' };
  }

  const weekday = weekdayLaPaz(startsAt);
  if (isMondayClosed(weekday)) {
    return { success: false, error: 'El restaurante no atiende los lunes.' };
  }

  try {
    const admin = createAdminClient();

    const { data: period } = await admin
      .from('service_periods')
      .select('turn_minutes, prep_minutes')
      .eq('weekday', weekday)
      .eq('kind', parsed.data.service)
      .maybeSingle();

    const turnMinutes =
      period?.turn_minutes ?? (parsed.data.service === 'almuerzo' ? 105 : 120);
    const prepMinutes = period?.prep_minutes ?? 15;

    const endsAt = new Date(startsAt.getTime() + turnMinutes * 60 * 1000);
    const occupiedUntil = new Date(endsAt.getTime() + prepMinutes * 60 * 1000);
    const occupiedRange = `[${startsAt.toISOString()},${occupiedUntil.toISOString()})`;

    // Registrar o recuperar cliente sin sobrescribir su nombre histórico
    const trimmedEmail = parsed.data.guestEmail?.trim() || null;
    const { data: existingCustomer, error: lookupCustError } = await admin
      .from('customers')
      .select('id, email')
      .eq('phone_e164', parsed.data.guestPhone)
      .maybeSingle();

    if (lookupCustError) {
      return { success: false, error: 'No se pudo consultar al cliente.' };
    }

    let customerId = existingCustomer?.id ?? null;
    if (!customerId) {
      const { data: insertedCustomer, error: insertCustError } = await admin
        .from('customers')
        .insert({
          name: parsed.data.guestName.trim(),
          phone_e164: parsed.data.guestPhone,
          email: trimmedEmail,
        })
        .select('id')
        .single();

      if (insertCustError?.code === '23505') {
        const { data: concurrentCustomer, error: retryError } = await admin
          .from('customers')
          .select('id')
          .eq('phone_e164', parsed.data.guestPhone)
          .single();

        if (retryError || !concurrentCustomer) {
          return { success: false, error: 'No se pudo registrar al cliente.' };
        }
        customerId = concurrentCustomer.id;
      } else if (insertCustError || !insertedCustomer) {
        return { success: false, error: 'No se pudo registrar al cliente.' };
      } else {
        customerId = insertedCustomer.id;
      }
    } else if (!existingCustomer?.email && trimmedEmail) {
      await admin
        .from('customers')
        .update({ email: trimmedEmail })
        .eq('id', customerId);
    }

    // Buscar mesa disponible (si se indicó una, verificarla; si no, buscar mejor ajuste)
    let chosenTableId: number | null = parsed.data.tableId ?? null;
    if (!chosenTableId) {
      let tableQuery = admin
        .from('dining_tables')
        .select('id, area, capacity, code')
        .eq('is_active', true)
        .gte('capacity', parsed.data.partySize)
        .order('capacity', { ascending: true })
        .order('code', { ascending: true });

      if (parsed.data.areaPreference) {
        tableQuery = tableQuery.eq('area', parsed.data.areaPreference);
      }

      const { data: candidateTables } = await tableQuery;

      if (candidateTables && candidateTables.length > 0) {
        const candidateIds = candidateTables.map((t) => t.id);
        const [{ data: busyAssignments }, { data: blocks }] = await Promise.all([
          admin
            .from('reservation_tables')
            .select('table_id')
            .eq('active', true)
            .in('table_id', candidateIds)
            .overlaps('occupied_during', occupiedRange),
          admin
            .from('blocks')
            .select('scope, area, table_id')
            .overlaps('during', occupiedRange),
        ]);

        const busyIds = new Set((busyAssignments ?? []).map((b) => b.table_id));
        const activeBlocks = blocks ?? [];

        const available = candidateTables.find((t) => {
          if (busyIds.has(t.id)) return false;
          const isBlocked = activeBlocks.some(
            (b) =>
              b.scope === 'restaurante' ||
              (b.scope === 'area' && b.area === t.area) ||
              (b.scope === 'mesa' && b.table_id === t.id)
          );
          return !isBlocked;
        });

        chosenTableId = available?.id ?? null;
      }
    }

    const { data: codeData, error: codeError } = await admin.rpc(
      'generate_reservation_code'
    );
    if (codeError || typeof codeData !== 'string') {
      return { success: false, error: 'No se pudo generar el código de reserva.' };
    }

    const isImmediateWalkIn =
      Boolean(parsed.data.seatImmediately) ||
      (parsed.data.channel === 'presencial' &&
        Math.abs(startsAt.getTime() - Date.now()) <= 30 * 60 * 1000);

    const initialStatus: ReservationStatus =
      isImmediateWalkIn && chosenTableId
        ? 'sentada'
        : chosenTableId
          ? 'confirmada'
          : 'pendiente';

    const { data: created, error: insertError } = await admin
      .from('reservations')
      .insert({
        code: codeData,
        customer_id: customerId,
        guest_name: parsed.data.guestName.trim(),
        guest_phone: parsed.data.guestPhone,
        guest_email: parsed.data.guestEmail?.trim() || null,
        party_size: parsed.data.partySize,
        area_preference: parsed.data.areaPreference || null,
        service: parsed.data.service,
        starts_at: startsAt.toISOString(),
        ends_at: endsAt.toISOString(),
        status: initialStatus,
        channel: parsed.data.channel,
        notes: parsed.data.notes?.trim() || null,
        needs_manual_review: !chosenTableId,
        created_by: staff.user_id,
      })
      .select('id, code, status')
      .single();

    if (insertError || !created) {
      return { success: false, error: 'No se pudo crear la reserva manual.' };
    }

    if (chosenTableId) {
      const { error: rtError } = await admin.from('reservation_tables').insert({
        reservation_id: created.id,
        table_id: chosenTableId,
        occupied_during: occupiedRange,
        active: true,
      });

      if (rtError) {
        // Si la mesa elegida colisionó, revertir la reserva creada
        await admin.from('reservations').delete().eq('id', created.id);
        return {
          success: false,
          error:
            rtError.code === '23P01'
              ? 'La mesa seleccionada ya está ocupada en ese horario.'
              : 'No se pudo asignar la mesa seleccionada.',
        };
      }

      if (initialStatus === 'sentada') {
        await admin
          .from('dining_tables')
          .update({ floor_status: 'ocupada' })
          .eq('id', chosenTableId);
      }
    }

    await admin.from('reservation_events').insert({
      reservation_id: created.id,
      old_status: null,
      new_status: initialStatus,
      changed_by: staff.user_id,
      notes: `Creada manualmente (${parsed.data.channel})`,
    });

    // Verificar si existe una reserva confirmada próxima en la misma mesa (aviso para walk-ins)
    let warning: string | undefined;
    if (chosenTableId && parsed.data.channel === 'presencial') {
      const lookaheadEnd = new Date(
        occupiedUntil.getTime() + 90 * 60 * 1000
      ).toISOString();
      const { data: nextBookings } = await admin
        .from('reservation_tables')
        .select('reservations!inner ( code, starts_at, status )')
        .eq('table_id', chosenTableId)
        .eq('active', true)
        .neq('reservation_id', created.id)
        .in('reservations.status', ['confirmada', 'pendiente'])
        .gte('reservations.starts_at', occupiedUntil.toISOString())
        .lte('reservations.starts_at', lookaheadEnd);

      const firstNext = (nextBookings ?? [])[0]?.reservations as
        | { code: string; starts_at: string }
        | Array<{ code: string; starts_at: string }>
        | undefined;
      const nextRes = Array.isArray(firstNext) ? firstNext[0] : firstNext;
      if (nextRes) {
        warning = `Aviso: esta mesa tiene una reserva próxima (${nextRes.code}) a las ${formatTimeLaPaz(new Date(nextRes.starts_at))}.`;
      }
    }

    revalidatePath('/admin');
    revalidatePath('/admin/reservas');
    revalidatePath('/admin/mesas');

    return {
      success: true,
      data: {
        id: created.id,
        code: created.code,
        status: created.status as ReservationStatus,
        warning,
      },
    };
  } catch {
    return {
      success: false,
      error: 'Error inesperado al crear la reserva manual.',
    };
  }
}

/**
 * Lista entradas de la lista de espera, filtradas opcionalmente por fecha.
 */
export async function getWaitlist(
  date?: string
): Promise<AdminActionResult<WaitlistItem[]>> {
  await requireAuth();

  if (date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { success: false, error: 'Formato de fecha inválido.' };
  }

  try {
    const admin = createAdminClient();
    let query = admin
      .from('waitlist')
      .select('id, name, phone_e164, party_size, date, preferred_time, notes, status, created_at')
      .order('date', { ascending: true })
      .order('created_at', { ascending: true });

    if (date) {
      query = query.eq('date', date);
    }

    const { data, error } = await query;
    if (error) {
      return { success: false, error: 'Error al cargar la lista de espera.' };
    }

    const items: WaitlistItem[] = (data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      phoneE164: row.phone_e164,
      partySize: row.party_size,
      date: row.date,
      preferredTime: row.preferred_time,
      notes: row.notes,
      status: row.status as WaitlistStatus,
      createdAt: row.created_at,
    }));

    return { success: true, data: items };
  } catch {
    return { success: false, error: 'Error al cargar la lista de espera.' };
  }
}

/**
 * Actualiza el estado de un registro en la lista de espera.
 */
export async function updateWaitlistStatus(
  id: number,
  status: WaitlistStatus
): Promise<AdminActionResult> {
  await requireAuth();

  const parsed = waitlistStatusSchema.safeParse({ id, status });
  if (!parsed.success) {
    return { success: false, error: 'Estado de lista de espera inválido.' };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from('waitlist')
      .update({ status: parsed.data.status })
      .eq('id', parsed.data.id);

    if (error) {
      return {
        success: false,
        error: 'No se pudo actualizar el estado en lista de espera.',
      };
    }

    revalidatePath('/admin/reservas');
    return { success: true };
  } catch {
    return {
      success: false,
      error: 'No se pudo actualizar el estado en lista de espera.',
    };
  }
}

export interface MonthlyDayCount {
  date: string;
  total: number;
  pending: number;
  confirmed: number;
  seated: number;
}

/**
 * Obtiene conteos diarios de reservas para un mes (YYYY-MM) en hora La Paz.
 */
export async function getMonthlyReservationCounts(
  yearMonth: string
): Promise<AdminActionResult<MonthlyDayCount[]>> {
  await requireAuth();

  if (!/^\d{4}-\d{2}$/.test(yearMonth)) {
    return { success: false, error: 'Formato de mes inválido.' };
  }

  try {
    const [year, month] = yearMonth.split('-').map(Number);
    const firstDay = `${yearMonth}-01`;
    const nextMonthDate = new Date(Date.UTC(year, month, 1));
    const nextMonthFirstDay = nextMonthDate.toISOString().slice(0, 10);

    const startUtc = laPazToUtc(firstDay, '00:00').toISOString();
    const endUtc = laPazToUtc(nextMonthFirstDay, '00:00').toISOString();

    const admin = createAdminClient();
    const { data, error } = await admin
      .from('reservations')
      .select('starts_at, status')
      .gte('starts_at', startUtc)
      .lt('starts_at', endUtc);

    if (error) {
      return { success: false, error: 'Error al cargar el calendario mensual.' };
    }

    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/La_Paz',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });

    const map = new Map<string, MonthlyDayCount>();
    for (const row of data ?? []) {
      if (row.status === 'cancelada') continue;
      const dateKey = fmt.format(new Date(row.starts_at));
      const cur = map.get(dateKey) ?? {
        date: dateKey,
        total: 0,
        pending: 0,
        confirmed: 0,
        seated: 0,
      };
      cur.total += 1;
      if (row.status === 'pendiente') cur.pending += 1;
      if (row.status === 'confirmada') cur.confirmed += 1;
      if (row.status === 'sentada') cur.seated += 1;
      map.set(dateKey, cur);
    }

    return {
      success: true,
      data: Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date)),
    };
  } catch {
    return { success: false, error: 'Error al cargar el calendario mensual.' };
  }
}
