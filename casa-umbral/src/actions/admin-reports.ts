'use server';

import 'server-only';

import { z } from 'zod/v4';
import { requireAdmin } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import { BIZ_TZ, laPazToUtc, weekdayLaPaz } from '@/lib/time';

export interface ReportActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface CountEntry {
  key: string;
  count: number;
  guests: number;
}

export interface ReservationStatsReport {
  startDate: string;
  endDate: string;
  totalReservations: number;
  totalGuests: number;
  byDay: CountEntry[];
  byHour: CountEntry[];
  byChannel: CountEntry[];
  byStatus: CountEntry[];
}

export interface DemandReport {
  startDate: string;
  endDate: string;
  totalReservations: number;
  averagePartySize: number;
  peakHours: CountEntry[];
  peakDays: CountEntry[];
  byWeekday: Array<{ weekday: number; label: string; count: number; guests: number }>;
  byService: Array<{ service: 'almuerzo' | 'cena'; count: number; guests: number }>;
}

export interface NoShowDetailItem {
  id: number;
  code: string;
  guestName: string;
  guestPhone: string;
  partySize: number;
  service: 'almuerzo' | 'cena';
  startsAt: string;
  status: 'no_presentado' | 'cancelada';
  channel: string;
}

export interface NoShowReport {
  startDate: string;
  endDate: string;
  totalReservations: number;
  noShowCount: number;
  cancelledCount: number;
  noShowRate: number;
  cancellationRate: number;
  lostGuests: number;
  byChannel: Array<{
    channel: string;
    noShows: number;
    cancelled: number;
    total: number;
  }>;
  items: NoShowDetailItem[];
}

const WEEKDAY_LABELS: Record<number, string> = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
  7: 'Domingo',
};

const dateRangeSchema = z
  .object({
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inicial inválida'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha final inválida'),
  })
  .superRefine((val, ctx) => {
    if (val.startDate > val.endDate) {
      ctx.addIssue({
        code: 'custom',
        message: 'La fecha inicial no puede ser posterior a la fecha final.',
      });
    }
    const diffMs =
      new Date(`${val.endDate}T00:00:00Z`).getTime() -
      new Date(`${val.startDate}T00:00:00Z`).getTime();
    if (diffMs > 366 * 24 * 60 * 60 * 1000) {
      ctx.addIssue({
        code: 'custom',
        message: 'El rango máximo permitido para reportes es de 366 días.',
      });
    }
  });

function addOneDay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  return next.toISOString().slice(0, 10);
}

function getLaPazDateKey(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: BIZ_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function getLaPazHourKey(date: Date): string {
  const hour = new Intl.DateTimeFormat('en-GB', {
    timeZone: BIZ_TZ,
    hour: '2-digit',
    hour12: false,
  }).format(date);
  return `${hour.padStart(2, '0')}:00`;
}

function mapToSortedEntries(
  map: Map<string, { count: number; guests: number }>,
  sortBy: 'key' | 'countDesc'
): CountEntry[] {
  const entries: CountEntry[] = Array.from(map.entries()).map(([key, val]) => ({
    key,
    count: val.count,
    guests: val.guests,
  }));

  if (sortBy === 'countDesc') {
    entries.sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
  } else {
    entries.sort((a, b) => a.key.localeCompare(b.key));
  }

  return entries;
}

function incrementGroup(
  map: Map<string, { count: number; guests: number }>,
  key: string,
  guests: number
) {
  const prev = map.get(key) ?? { count: 0, guests: 0 };
  map.set(key, { count: prev.count + 1, guests: prev.guests + guests });
}

interface ReportReservationRow {
  id: number;
  code: string;
  guest_name: string;
  guest_phone: string;
  party_size: number;
  service: 'almuerzo' | 'cena';
  starts_at: string;
  status: string;
  channel: string;
}

async function fetchReservationsInRange(
  startDate: string,
  endDate: string
): Promise<ReportReservationRow[]> {
  const admin = createAdminClient();
  const startUtc = laPazToUtc(startDate, '00:00').toISOString();
  const endUtc = laPazToUtc(addOneDay(endDate), '00:00').toISOString();

  const { data, error } = await admin
    .from('reservations')
    .select(
      'id, code, guest_name, guest_phone, party_size, service, starts_at, status, channel'
    )
    .gte('starts_at', startUtc)
    .lt('starts_at', endUtc)
    .order('starts_at', { ascending: true });

  if (error) {
    throw new Error('DB_QUERY_FAILED');
  }

  return (data ?? []) as ReportReservationRow[];
}

/**
 * Estadísticas generales de reservas por día, hora, canal y estado (solo Administrador general).
 */
export async function getReservationStats(
  startDate: string,
  endDate: string
): Promise<ReportActionResult<ReservationStatsReport>> {
  await requireAdmin();

  const parsed = dateRangeSchema.safeParse({ startDate, endDate });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Rango de fechas inválido.',
    };
  }

  try {
    const rows = await fetchReservationsInRange(
      parsed.data.startDate,
      parsed.data.endDate
    );

    const byDayMap = new Map<string, { count: number; guests: number }>();
    const byHourMap = new Map<string, { count: number; guests: number }>();
    const byChannelMap = new Map<string, { count: number; guests: number }>();
    const byStatusMap = new Map<string, { count: number; guests: number }>();

    let totalGuests = 0;

    for (const row of rows) {
      const startsAtDate = new Date(row.starts_at);
      totalGuests += row.party_size;

      incrementGroup(byDayMap, getLaPazDateKey(startsAtDate), row.party_size);
      incrementGroup(byHourMap, getLaPazHourKey(startsAtDate), row.party_size);
      incrementGroup(byChannelMap, row.channel, row.party_size);
      incrementGroup(byStatusMap, row.status, row.party_size);
    }

    return {
      success: true,
      data: {
        startDate: parsed.data.startDate,
        endDate: parsed.data.endDate,
        totalReservations: rows.length,
        totalGuests,
        byDay: mapToSortedEntries(byDayMap, 'key'),
        byHour: mapToSortedEntries(byHourMap, 'key'),
        byChannel: mapToSortedEntries(byChannelMap, 'countDesc'),
        byStatus: mapToSortedEntries(byStatusMap, 'countDesc'),
      },
    };
  } catch {
    return {
      success: false,
      error: 'Error al generar las estadísticas de reservas.',
    };
  }
}

/**
 * Reporte de demanda: horas pico, días pico y distribución por día de semana y servicio (solo Administrador general).
 */
export async function getDemandReport(
  startDate: string,
  endDate: string
): Promise<ReportActionResult<DemandReport>> {
  await requireAdmin();

  const parsed = dateRangeSchema.safeParse({ startDate, endDate });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Rango de fechas inválido.',
    };
  }

  try {
    const rows = await fetchReservationsInRange(
      parsed.data.startDate,
      parsed.data.endDate
    );

    // Excluir canceladas para medir demanda efectiva
    const activeDemandRows = rows.filter((r) => r.status !== 'cancelada');

    const byHourMap = new Map<string, { count: number; guests: number }>();
    const byDayMap = new Map<string, { count: number; guests: number }>();
    const byWeekdayMap = new Map<number, { count: number; guests: number }>();
    const byServiceMap = new Map<'almuerzo' | 'cena', { count: number; guests: number }>([
      ['almuerzo', { count: 0, guests: 0 }],
      ['cena', { count: 0, guests: 0 }],
    ]);

    let totalGuests = 0;

    for (const row of activeDemandRows) {
      const startsAtDate = new Date(row.starts_at);
      totalGuests += row.party_size;

      incrementGroup(byHourMap, getLaPazHourKey(startsAtDate), row.party_size);
      incrementGroup(byDayMap, getLaPazDateKey(startsAtDate), row.party_size);

      const wd = weekdayLaPaz(startsAtDate);
      const prevWd = byWeekdayMap.get(wd) ?? { count: 0, guests: 0 };
      byWeekdayMap.set(wd, {
        count: prevWd.count + 1,
        guests: prevWd.guests + row.party_size,
      });

      const prevSvc = byServiceMap.get(row.service) ?? { count: 0, guests: 0 };
      byServiceMap.set(row.service, {
        count: prevSvc.count + 1,
        guests: prevSvc.guests + row.party_size,
      });
    }

    const total = activeDemandRows.length;
    const averagePartySize =
      total > 0 ? Math.round((totalGuests / total) * 10) / 10 : 0;

    const byWeekday = Array.from(byWeekdayMap.entries())
      .sort(([a], [b]) => a - b)
      .map(([weekday, val]) => ({
        weekday,
        label: WEEKDAY_LABELS[weekday] ?? String(weekday),
        count: val.count,
        guests: val.guests,
      }));

    const byService = (['almuerzo', 'cena'] as const).map((service) => {
      const val = byServiceMap.get(service) ?? { count: 0, guests: 0 };
      return { service, count: val.count, guests: val.guests };
    });

    return {
      success: true,
      data: {
        startDate: parsed.data.startDate,
        endDate: parsed.data.endDate,
        totalReservations: total,
        averagePartySize,
        peakHours: mapToSortedEntries(byHourMap, 'countDesc'),
        peakDays: mapToSortedEntries(byDayMap, 'countDesc'),
        byWeekday,
        byService,
      },
    };
  } catch {
    return {
      success: false,
      error: 'Error al generar el reporte de demanda.',
    };
  }
}

/**
 * Reporte de ausencias (no_presentado) y cancelaciones (solo Administrador general).
 */
export async function getNoShowReport(
  startDate: string,
  endDate: string
): Promise<ReportActionResult<NoShowReport>> {
  await requireAdmin();

  const parsed = dateRangeSchema.safeParse({ startDate, endDate });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Rango de fechas inválido.',
    };
  }

  try {
    const rows = await fetchReservationsInRange(
      parsed.data.startDate,
      parsed.data.endDate
    );

    const channelStats = new Map<
      string,
      { noShows: number; cancelled: number; total: number }
    >();
    const items: NoShowDetailItem[] = [];

    let noShowCount = 0;
    let cancelledCount = 0;
    let lostGuests = 0;

    for (const row of rows) {
      const ch = channelStats.get(row.channel) ?? {
        noShows: 0,
        cancelled: 0,
        total: 0,
      };
      ch.total += 1;

      if (row.status === 'no_presentado') {
        noShowCount += 1;
        lostGuests += row.party_size;
        ch.noShows += 1;
        items.push({
          id: row.id,
          code: row.code,
          guestName: row.guest_name,
          guestPhone: row.guest_phone,
          partySize: row.party_size,
          service: row.service,
          startsAt: row.starts_at,
          status: 'no_presentado',
          channel: row.channel,
        });
      } else if (row.status === 'cancelada') {
        cancelledCount += 1;
        lostGuests += row.party_size;
        ch.cancelled += 1;
        items.push({
          id: row.id,
          code: row.code,
          guestName: row.guest_name,
          guestPhone: row.guest_phone,
          partySize: row.party_size,
          service: row.service,
          startsAt: row.starts_at,
          status: 'cancelada',
          channel: row.channel,
        });
      }

      channelStats.set(row.channel, ch);
    }

    const total = rows.length;
    const noShowRate =
      total > 0 ? Math.round((noShowCount / total) * 1000) / 10 : 0;
    const cancellationRate =
      total > 0 ? Math.round((cancelledCount / total) * 1000) / 10 : 0;

    return {
      success: true,
      data: {
        startDate: parsed.data.startDate,
        endDate: parsed.data.endDate,
        totalReservations: total,
        noShowCount,
        cancelledCount,
        noShowRate,
        cancellationRate,
        lostGuests,
        byChannel: Array.from(channelStats.entries()).map(([channel, stats]) => ({
          channel,
          noShows: stats.noShows,
          cancelled: stats.cancelled,
          total: stats.total,
        })),
        items,
      },
    };
  } catch {
    return {
      success: false,
      error: 'Error al generar el reporte de ausencias y cancelaciones.',
    };
  }
}
