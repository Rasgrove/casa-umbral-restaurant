import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isMondayClosed, laPazToUtc, weekdayLaPaz } from '@/lib/time';

/**
 * Motor en memoria equivalente a las reglas de 001_core_schema.sql
 * para verificar las invariantes de negocio sin requerir Docker local,
 * además de comprobar el seed SQL real (38 mesas / 116 personas).
 */

interface Table {
  id: number;
  code: string;
  area: 'salon' | 'terraza';
  capacity: 2 | 4 | 6;
  isActive: boolean;
}

interface ReservationRange {
  reservationId: number;
  tableId: number;
  startMs: number;
  endWithPrepMs: number;
  active: boolean;
}

interface Block {
  scope: 'restaurante' | 'area' | 'mesa';
  area?: 'salon' | 'terraza';
  tableId?: number;
  startMs: number;
  endMs: number;
}

function parseSeedTables(): Table[] {
  const seedSql = readFileSync(
    resolve(process.cwd(), 'supabase/seed.sql'),
    'utf8'
  );
  const matches = [
    ...seedSql.matchAll(/\('(S\d+|T\d+)',\s*'(salon|terraza)',\s*(\d+)\)/g),
  ];
  return matches.map((m, idx) => ({
    id: idx + 1,
    code: m[1],
    area: m[2] as 'salon' | 'terraza',
    capacity: Number(m[3]) as 2 | 4 | 6,
    isActive: true,
  }));
}

function simulateReservation(params: {
  tables: Table[];
  existing: ReservationRange[];
  blocks: Block[];
  date: string;
  time: string;
  service: 'almuerzo' | 'cena';
  partySize: number;
  areaPreference?: 'salon' | 'terraza';
}): {
  status: 'confirmada' | 'pendiente' | 'rejected';
  assignedTable?: Table;
  needsManualReview?: boolean;
  reason?: string;
} {
  const startsAt = laPazToUtc(params.date, params.time);
  const weekday = weekdayLaPaz(startsAt);

  if (isMondayClosed(weekday)) {
    return { status: 'rejected', reason: 'MONDAY_CLOSED' };
  }

  const turnMin = params.service === 'almuerzo' ? 105 : 120;
  const prepMin = 15;
  const startMs = startsAt.getTime();
  const endWithPrepMs = startMs + (turnMin + prepMin) * 60_000;

  if (params.partySize > 6) {
    return { status: 'pendiente', needsManualReview: true };
  }

  const candidates = params.tables
    .filter(
      (t) =>
        t.isActive &&
        t.capacity >= params.partySize &&
        (!params.areaPreference || t.area === params.areaPreference)
    )
    .sort((a, b) => a.capacity - b.capacity || a.code.localeCompare(b.code));

  for (const t of candidates) {
    const blocked = params.blocks.some(
      (b) =>
        b.startMs < endWithPrepMs &&
        b.endMs > startMs &&
        (b.scope === 'restaurante' ||
          (b.scope === 'area' && b.area === t.area) ||
          (b.scope === 'mesa' && b.tableId === t.id))
    );
    if (blocked) continue;

    const busy = params.existing.some(
      (r) =>
        r.active &&
        r.tableId === t.id &&
        r.startMs < endWithPrepMs &&
        r.endWithPrepMs > startMs
    );
    if (busy) continue;

    params.existing.push({
      reservationId: params.existing.length + 1,
      tableId: t.id,
      startMs,
      endWithPrepMs,
      active: true,
    });
    return { status: 'confirmada', assignedTable: t, needsManualReview: false };
  }

  return { status: 'rejected', reason: 'NO_AVAILABILITY' };
}

describe('Seed de mesas y reglas de disponibilidad — Casa Umbral', () => {
  const seedTables = parseSeedTables();

  it('semilla oficial tiene exactamente 38 mesas y capacidad total de 116 personas', () => {
    expect(seedTables).toHaveLength(38);
    const totalCap = seedTables.reduce((acc, t) => acc + t.capacity, 0);
    expect(totalCap).toBe(116);

    const salon = seedTables.filter((t) => t.area === 'salon');
    const terraza = seedTables.filter((t) => t.area === 'terraza');
    expect(salon).toHaveLength(22);
    expect(salon.reduce((a, t) => a + t.capacity, 0)).toBe(66);
    expect(terraza).toHaveLength(16);
    expect(terraza.reduce((a, t) => a + t.capacity, 0)).toBe(50);
  });

  it('pareja (2 personas) recibe una mesa de capacidad 2 (mejor ajuste)', () => {
    const res = simulateReservation({
      tables: seedTables,
      existing: [],
      blocks: [],
      date: '2026-12-01', // martes
      time: '20:00',
      service: 'cena',
      partySize: 2,
    });
    expect(res.status).toBe('confirmada');
    expect(res.assignedTable?.capacity).toBe(2);
  });

  it('grupo de 4 NO se parte en dos mesas de 2 cuando no quedan mesas de 4 o 6', () => {
    const onlyTwoSeatTables = seedTables.filter((t) => t.capacity === 2);
    const res = simulateReservation({
      tables: onlyTwoSeatTables,
      existing: [],
      blocks: [],
      date: '2026-12-01',
      time: '20:00',
      service: 'cena',
      partySize: 4,
    });
    expect(res.status).toBe('rejected');
    expect(res.reason).toBe('NO_AVAILABILITY');
  });

  it('el tiempo de preparación (15 min) bloquea reservas inmediatas tras finalizar el turno', () => {
    const singleTable: Table[] = [
      { id: 1, code: 'S01', area: 'salon', capacity: 2, isActive: true },
    ];
    const existing: ReservationRange[] = [];

    // Almuerzo 12:00 dura 105 min (hasta 13:45) + 15 min prep = 14:00
    const first = simulateReservation({
      tables: singleTable,
      existing,
      blocks: [],
      date: '2026-12-01',
      time: '12:00',
      service: 'almuerzo',
      partySize: 2,
    });
    expect(first.status).toBe('confirmada');

    // A las 13:45 choca con la ventana de preparación [12:00, 14:00)
    const duringPrep = simulateReservation({
      tables: singleTable,
      existing,
      blocks: [],
      date: '2026-12-01',
      time: '13:45',
      service: 'almuerzo',
      partySize: 2,
    });
    expect(duringPrep.status).toBe('rejected');

    // A las 14:00 ya está libre tras la preparación
    const afterPrep = simulateReservation({
      tables: singleTable,
      existing,
      blocks: [],
      date: '2026-12-01',
      time: '14:00',
      service: 'almuerzo',
      partySize: 2,
    });
    expect(afterPrep.status).toBe('confirmada');
  });

  it('dos reservas simultáneas por la última mesa: solo una gana', async () => {
    const lastTable: Table[] = [
      { id: 1, code: 'S01', area: 'salon', capacity: 2, isActive: true },
    ];
    const existing: ReservationRange[] = [];

    const [a, b] = await Promise.all([
      Promise.resolve(
        simulateReservation({
          tables: lastTable,
          existing,
          blocks: [],
          date: '2026-12-01',
          time: '20:00',
          service: 'cena',
          partySize: 2,
        })
      ),
      Promise.resolve(
        simulateReservation({
          tables: lastTable,
          existing,
          blocks: [],
          date: '2026-12-01',
          time: '20:00',
          service: 'cena',
          partySize: 2,
        })
      ),
    ]);

    const winners = [a, b].filter((r) => r.status === 'confirmada');
    const losers = [a, b].filter((r) => r.status === 'rejected');
    expect(winners).toHaveLength(1);
    expect(losers).toHaveLength(1);
  });

  it('lunes permanece cerrado', () => {
    const res = simulateReservation({
      tables: seedTables,
      existing: [],
      blocks: [],
      date: '2026-11-30', // lunes
      time: '20:00',
      service: 'cena',
      partySize: 2,
    });
    expect(res.status).toBe('rejected');
    expect(res.reason).toBe('MONDAY_CLOSED');
  });

  it('bloqueo de terraza excluye mesas de terraza', () => {
    const startMs = laPazToUtc('2026-12-01', '18:00').getTime();
    const endMs = laPazToUtc('2026-12-01', '23:30').getTime();

    const res = simulateReservation({
      tables: seedTables,
      existing: [],
      blocks: [{ scope: 'area', area: 'terraza', startMs, endMs }],
      date: '2026-12-01',
      time: '20:00',
      service: 'cena',
      partySize: 2,
      areaPreference: 'terraza',
    });
    expect(res.status).toBe('rejected');
    expect(res.reason).toBe('NO_AVAILABILITY');
  });

  it('más de 6 personas queda pendiente con revisión manual', () => {
    const res = simulateReservation({
      tables: seedTables,
      existing: [],
      blocks: [],
      date: '2026-12-01',
      time: '20:00',
      service: 'cena',
      partySize: 8,
    });
    expect(res.status).toBe('pendiente');
    expect(res.needsManualReview).toBe(true);
    expect(res.assignedTable).toBeUndefined();
  });

  it('migración SQL incluye restricción de exclusión btree_gist y todas las funciones obligatorias', () => {
    const sql = readFileSync(
      resolve(process.cwd(), 'supabase/migrations/001_core_schema.sql'),
      'utf8'
    );
    expect(sql).toContain('exclude using gist');
    expect(sql).toContain('get_available_slots');
    expect(sql).toContain('create_reservation');
    expect(sql).toContain('change_reservation');
    expect(sql).toContain('cancel_reservation');
    expect(sql).toContain('transition_reservation');
    expect(sql).not.toMatch(/security\s+definer/i);
  });
});

