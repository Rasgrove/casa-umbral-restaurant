'use server';

import 'server-only';

import { revalidatePath } from 'next/cache';
import { z } from 'zod/v4';
import { requireAdmin, requireAuth } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';

export type FloorStatus = 'libre' | 'ocupada' | 'pendiente_preparacion';
export type DerivedTableStatus =
  | FloorStatus
  | 'reservada'
  | 'fuera_de_servicio';
export type TableArea = 'salon' | 'terraza';
export type BlockScope = 'restaurante' | 'area' | 'mesa';

export interface TableActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface DiningTableItem {
  id: number;
  code: string;
  area: TableArea;
  capacity: number;
  floorStatus: FloorStatus;
  effectiveStatus: DerivedTableStatus;
  upcomingReservationAt: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface BlockItem {
  id: number;
  scope: BlockScope;
  area: TableArea | null;
  tableId: number | null;
  tableCode: string | null;
  during: string;
  startsAt: string | null;
  endsAt: string | null;
  reason: string;
  createdAt: string;
}

const floorStatusSchema = z.object({
  tableId: z.number().int().positive(),
  status: z.enum(['libre', 'ocupada', 'pendiente_preparacion']),
});

const duringInputSchema = z.union([
  z.string().min(5),
  z.object({
    start: z.string().min(1),
    end: z.string().min(1),
  }),
]);

const createBlockSchema = z
  .object({
    scope: z.enum(['restaurante', 'area', 'mesa']),
    area: z.enum(['salon', 'terraza']).nullable().optional(),
    tableId: z.number().int().positive().nullable().optional(),
    during: duringInputSchema,
    reason: z.string().max(300).default(''),
  })
  .superRefine((val, ctx) => {
    if (val.scope === 'area' && !val.area) {
      ctx.addIssue({
        code: 'custom',
        message: 'Debe seleccionar el área a bloquear.',
      });
    }
    if (val.scope === 'mesa' && !val.tableId) {
      ctx.addIssue({
        code: 'custom',
        message: 'Debe seleccionar la mesa a bloquear.',
      });
    }
  });

function parsePgRange(rangeStr: string): { startsAt: string | null; endsAt: string | null } {
  const cleaned = rangeStr.replace(/^[\[(]|[\])]$/g, '');
  const parts = cleaned.split(',');
  if (parts.length !== 2) {
    return { startsAt: null, endsAt: null };
  }
  const startRaw = parts[0].replace(/^"|"$/g, '').trim();
  const endRaw = parts[1].replace(/^"|"$/g, '').trim();
  const startDate = startRaw ? new Date(startRaw) : null;
  const endDate = endRaw ? new Date(endRaw) : null;

  return {
    startsAt: startDate && !Number.isNaN(startDate.getTime()) ? startDate.toISOString() : null,
    endsAt: endDate && !Number.isNaN(endDate.getTime()) ? endDate.toISOString() : null,
  };
}

function formatPgRange(
  input: string | { start: string; end: string }
): string | null {
  if (typeof input === 'string') {
    const parsed = parsePgRange(input);
    if (!parsed.startsAt || !parsed.endsAt) return null;
    if (new Date(parsed.startsAt) >= new Date(parsed.endsAt)) return null;
    return `[${parsed.startsAt},${parsed.endsAt})`;
  }

  const start = new Date(input.start);
  const end = new Date(input.end);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start >= end) {
    return null;
  }
  return `[${start.toISOString()},${end.toISOString()})`;
}

/**
 * Obtiene todas las mesas con su estado actual en piso y estado derivado
 * (reservada si tiene reserva confirmada en <= 120 min; fuera_de_servicio si está bloqueada o inactiva).
 */
export async function getTables(): Promise<TableActionResult<DiningTableItem[]>> {
  await requireAuth();

  try {
    const admin = createAdminClient();
    const nowIso = new Date().toISOString();
    const in120MinIso = new Date(Date.now() + 120 * 60 * 1000).toISOString();

    const [
      { data, error },
      { data: activeBlocks },
      { data: upcomingAssignments },
    ] = await Promise.all([
      admin
        .from('dining_tables')
        .select('id, code, area, capacity, floor_status, is_active, created_at')
        .order('area', { ascending: true })
        .order('code', { ascending: true }),
      admin
        .from('blocks')
        .select('scope, area, table_id, during')
        .contains('during', nowIso),
      admin
        .from('reservation_tables')
        .select(
          `
          table_id,
          reservations!inner ( starts_at, status )
        `
        )
        .eq('active', true)
        .eq('reservations.status', 'confirmada')
        .gte('reservations.starts_at', nowIso)
        .lte('reservations.starts_at', in120MinIso),
    ]);

    if (error) {
      return { success: false, error: 'Error al cargar las mesas.' };
    }

    const upcomingByTable = new Map<number, string>();
    for (const row of upcomingAssignments ?? []) {
      const resRaw = row.reservations as
        | { starts_at: string; status: string }
        | Array<{ starts_at: string; status: string }>
        | null;
      const resObj = Array.isArray(resRaw) ? resRaw[0] : resRaw;
      if (!resObj) continue;
      const existing = upcomingByTable.get(row.table_id);
      if (!existing || resObj.starts_at < existing) {
        upcomingByTable.set(row.table_id, resObj.starts_at);
      }
    }

    const blocks = activeBlocks ?? [];

    const tables: DiningTableItem[] = (data ?? []).map((row) => {
      const floorStatus = row.floor_status as FloorStatus;
      const area = row.area as TableArea;
      const isBlockedNow = blocks.some(
        (b) =>
          b.scope === 'restaurante' ||
          (b.scope === 'area' && b.area === area) ||
          (b.scope === 'mesa' && b.table_id === row.id)
      );
      const upcomingAt = upcomingByTable.get(row.id) ?? null;

      let effectiveStatus: DerivedTableStatus = floorStatus;
      if (!row.is_active || isBlockedNow) {
        effectiveStatus = 'fuera_de_servicio';
      } else if (floorStatus === 'libre' && upcomingAt) {
        effectiveStatus = 'reservada';
      }

      return {
        id: row.id,
        code: row.code,
        area,
        capacity: row.capacity,
        floorStatus,
        effectiveStatus,
        upcomingReservationAt: upcomingAt,
        isActive: row.is_active,
        createdAt: row.created_at,
      };
    });

    return { success: true, data: tables };
  } catch {
    return { success: false, error: 'Error al cargar las mesas.' };
  }
}

const tableConfigSchema = z.object({
  tableId: z.number().int().positive(),
  area: z.enum(['salon', 'terraza']),
  capacity: z.union([z.literal(2), z.literal(4), z.literal(6)]),
});

/**
 * Edita el ambiente y la capacidad de una mesa (solo Administrador general).
 */
export async function updateTableConfig(
  tableId: number,
  config: { area: TableArea; capacity: 2 | 4 | 6 }
): Promise<TableActionResult> {
  await requireAdmin();

  const parsed = tableConfigSchema.safeParse({
    tableId,
    area: config.area,
    capacity: config.capacity,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: 'Configuración de mesa inválida (capacidad permitida: 2, 4 o 6).',
    };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from('dining_tables')
      .update({
        area: parsed.data.area,
        capacity: parsed.data.capacity,
      })
      .eq('id', parsed.data.tableId);

    if (error) {
      return {
        success: false,
        error: 'No se pudo actualizar la configuración de la mesa.',
      };
    }

    revalidatePath('/admin/mesas');
    revalidatePath('/admin/reservas');
    return { success: true };
  } catch {
    return {
      success: false,
      error: 'No se pudo actualizar la configuración de la mesa.',
    };
  }
}

/**
 * Cambia el estado operativo en piso de una mesa (libre / ocupada / pendiente_preparacion).
 */
export async function updateFloorStatus(
  tableId: number,
  status: FloorStatus
): Promise<TableActionResult> {
  await requireAuth();

  const parsed = floorStatusSchema.safeParse({ tableId, status });
  if (!parsed.success) {
    return { success: false, error: 'Estado de mesa inválido.' };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from('dining_tables')
      .update({ floor_status: parsed.data.status })
      .eq('id', parsed.data.tableId);

    if (error) {
      return { success: false, error: 'No se pudo actualizar el estado de la mesa.' };
    }

    revalidatePath('/admin');
    revalidatePath('/admin/mesas');
    return { success: true };
  } catch {
    return { success: false, error: 'No se pudo actualizar el estado de la mesa.' };
  }
}

/**
 * Habilita o deshabilita una mesa (solo Administrador general).
 */
export async function toggleTableActive(
  tableId: number
): Promise<TableActionResult<{ isActive: boolean }>> {
  await requireAdmin();

  const parsedId = z.number().int().positive().safeParse(tableId);
  if (!parsedId.success) {
    return { success: false, error: 'ID de mesa inválido.' };
  }

  try {
    const admin = createAdminClient();
    const { data: current, error: fetchError } = await admin
      .from('dining_tables')
      .select('is_active')
      .eq('id', parsedId.data)
      .maybeSingle();

    if (fetchError || !current) {
      return { success: false, error: 'Mesa no encontrada.' };
    }

    const nextActive = !current.is_active;
    const { error: updateError } = await admin
      .from('dining_tables')
      .update({ is_active: nextActive })
      .eq('id', parsedId.data);

    if (updateError) {
      return { success: false, error: 'No se pudo cambiar el estado de la mesa.' };
    }

    revalidatePath('/admin/mesas');
    return { success: true, data: { isActive: nextActive } };
  } catch {
    return { success: false, error: 'No se pudo cambiar el estado de la mesa.' };
  }
}

/**
 * Crea un bloqueo temporal de restaurante, área o mesa (solo Administrador general).
 */
export async function createBlock(
  scope: BlockScope,
  area: TableArea | null | undefined,
  tableId: number | null | undefined,
  during: string | { start: string; end: string },
  reason: string
): Promise<TableActionResult<{ id: number }>> {
  await requireAdmin();

  const parsed = createBlockSchema.safeParse({
    scope,
    area: area ?? null,
    tableId: tableId ?? null,
    during,
    reason,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos de bloqueo inválidos.',
    };
  }

  const formattedRange = formatPgRange(parsed.data.during);
  if (!formattedRange) {
    return {
      success: false,
      error: 'El rango horario de bloqueo no es válido (fin debe ser mayor al inicio).',
    };
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from('blocks')
      .insert({
        scope: parsed.data.scope,
        area: parsed.data.scope === 'area' ? parsed.data.area : null,
        table_id: parsed.data.scope === 'mesa' ? parsed.data.tableId : null,
        during: formattedRange,
        reason: parsed.data.reason.trim(),
      })
      .select('id')
      .single();

    if (error || !data) {
      return { success: false, error: 'No se pudo crear el bloqueo.' };
    }

    revalidatePath('/admin/mesas');
    revalidatePath('/admin/reservas');
    return { success: true, data: { id: data.id } };
  } catch {
    return { success: false, error: 'No se pudo crear el bloqueo.' };
  }
}

/**
 * Elimina un bloqueo existente (solo Administrador general).
 */
export async function removeBlock(blockId: number): Promise<TableActionResult> {
  await requireAdmin();

  const parsedId = z.number().int().positive().safeParse(blockId);
  if (!parsedId.success) {
    return { success: false, error: 'ID de bloqueo inválido.' };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin.from('blocks').delete().eq('id', parsedId.data);

    if (error) {
      return { success: false, error: 'No se pudo eliminar el bloqueo.' };
    }

    revalidatePath('/admin/mesas');
    revalidatePath('/admin/reservas');
    return { success: true };
  } catch {
    return { success: false, error: 'No se pudo eliminar el bloqueo.' };
  }
}

/**
 * Lista bloqueos vigentes o próximos (fin >= ahora).
 */
export async function getBlocks(): Promise<TableActionResult<BlockItem[]>> {
  await requireAuth();

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from('blocks')
      .select(
        `
        id,
        scope,
        area,
        table_id,
        during,
        reason,
        created_at,
        dining_tables ( code )
      `
      )
      .order('created_at', { ascending: false });

    if (error) {
      return { success: false, error: 'Error al cargar los bloqueos.' };
    }

    const nowMs = Date.now();
    const blocks: BlockItem[] = [];

    for (const row of data ?? []) {
      const { startsAt, endsAt } = parsePgRange(row.during);
      if (endsAt && new Date(endsAt).getTime() < nowMs) {
        continue;
      }
      const rawTable = row.dining_tables as
        | { code: string }
        | Array<{ code: string }>
        | null;
      const tableCode = Array.isArray(rawTable)
        ? (rawTable[0]?.code ?? null)
        : (rawTable?.code ?? null);

      blocks.push({
        id: row.id,
        scope: row.scope as BlockScope,
        area: row.area as TableArea | null,
        tableId: row.table_id,
        tableCode,
        during: row.during,
        startsAt,
        endsAt,
        reason: row.reason,
        createdAt: row.created_at,
      });
    }

    return { success: true, data: blocks };
  } catch {
    return { success: false, error: 'Error al cargar los bloqueos.' };
  }
}
