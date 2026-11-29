'use client';

import { useState, useTransition } from 'react';
import { z } from 'zod/v4';
import {
  getDemandReport,
  getNoShowReport,
  getReservationStats,
  type DemandReport,
  type NoShowReport,
  type ReservationStatsReport,
} from '@/actions/admin-reports';
import type { ReservationChannel, ReservationStatus } from '@/actions/admin-reservations';
import {
  CHANNEL_LABELS,
  RESERVATION_STATUS_LABELS,
  SERVICE_LABELS,
  formatDateShortBo,
  formatDateTimeBo,
  getTodayLaPazISO,
} from '@/lib/admin-constants';
import { formatPhoneDisplay } from '@/lib/phone';
import { ReservationStatusBadge } from './StatusBadge';
import {
  IconAlertTriangle,
  IconCalendar,
  IconChart,
  IconCheckCircle,
  IconUsers,
  IconXCircle,
} from './Icons';

interface ReportsClientProps {
  initialStartDate: string;
  initialEndDate: string;
  initialStats: ReservationStatsReport;
  initialDemand: DemandReport;
  initialNoShow: NoShowReport;
}

const rangeSchema = z
  .object({
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inicial inválida.'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha final inválida.'),
  })
  .superRefine((val, ctx) => {
    if (val.startDate > val.endDate) {
      ctx.addIssue({
        code: 'custom',
        message: 'La fecha inicial no puede ser mayor que la fecha final.',
      });
    }
  });

function shiftDateUTC(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const shifted = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return shifted.toISOString().slice(0, 10);
}

function getChannelLabel(channel: string): string {
  return channel in CHANNEL_LABELS
    ? CHANNEL_LABELS[channel as ReservationChannel]
    : channel;
}

function getStatusLabel(status: string): string {
  return status in RESERVATION_STATUS_LABELS
    ? RESERVATION_STATUS_LABELS[status as ReservationStatus]
    : status;
}

function getHeatmapTone(count: number, maxCount: number): string {
  if (maxCount === 0 || count === 0) return 'bg-paper text-stone';
  const ratio = count / maxCount;
  if (ratio >= 0.75) return 'bg-ember text-white';
  if (ratio >= 0.5) return 'bg-ember/65 text-white';
  if (ratio >= 0.25) return 'bg-ember/25 text-ink';
  return 'bg-paper-warm text-ink';
}

export function ReportsClient({
  initialStartDate,
  initialEndDate,
  initialStats,
  initialDemand,
  initialNoShow,
}: ReportsClientProps) {
  const [startDate, setStartDate] = useState(initialStartDate);
  const [endDate, setEndDate] = useState(initialEndDate);
  const [stats, setStats] = useState<ReservationStatsReport>(initialStats);
  const [demand, setDemand] = useState<DemandReport>(initialDemand);
  const [noShow, setNoShow] = useState<NoShowReport>(initialNoShow);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function loadRange(nextStart: string, nextEnd: string) {
    setErrorMsg(null);
    const parsed = rangeSchema.safeParse({ startDate: nextStart, endDate: nextEnd });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Rango de fechas inválido.');
      return;
    }

    startTransition(async () => {
      const [statsRes, demandRes, noShowRes] = await Promise.all([
        getReservationStats(nextStart, nextEnd),
        getDemandReport(nextStart, nextEnd),
        getNoShowReport(nextStart, nextEnd),
      ]);

      if (!statsRes.success || !statsRes.data) {
        setErrorMsg(statsRes.error ?? 'Error al cargar estadísticas.');
        return;
      }
      if (!demandRes.success || !demandRes.data) {
        setErrorMsg(demandRes.error ?? 'Error al cargar reporte de demanda.');
        return;
      }
      if (!noShowRes.success || !noShowRes.data) {
        setErrorMsg(noShowRes.error ?? 'Error al cargar reporte de ausencias.');
        return;
      }

      setStats(statsRes.data);
      setDemand(demandRes.data);
      setNoShow(noShowRes.data);
    });
  }

  function handleFilterSubmit(e: React.FormEvent) {
    e.preventDefault();
    loadRange(startDate, endDate);
  }

  function applyPreset(preset: '7d' | '30d' | 'month') {
    const today = getTodayLaPazISO();
    let nextStart = today;
    if (preset === '7d') {
      nextStart = shiftDateUTC(today, -6);
    } else if (preset === '30d') {
      nextStart = shiftDateUTC(today, -29);
    } else {
      nextStart = `${today.slice(0, 7)}-01`;
    }
    setStartDate(nextStart);
    setEndDate(today);
    loadRange(nextStart, today);
  }

  const maxByDayCount = Math.max(0, ...stats.byDay.map((d) => d.count));
  const maxByHourCount = Math.max(0, ...stats.byHour.map((h) => h.count));
  const maxByChannelCount = Math.max(0, ...stats.byChannel.map((c) => c.count));

  return (
    <div className="space-y-6">
      <header className="border-b border-ink/10 pb-4">
        <h1 className="text-2xl font-semibold text-ink">Reportes operativos</h1>
        <p className="text-sm text-stone">
          Análisis de reservas, horas pico, canales de captación, ausencias y cancelaciones
        </p>
      </header>

      {/* Selector de rango de fechas */}
      <section className="rounded-xl border border-ink/10 bg-white p-4">
        <form
          onSubmit={handleFilterSubmit}
          className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div>
              <label htmlFor="rep-start" className="mb-1 block text-xs font-semibold text-stone">
                Desde
              </label>
              <input
                id="rep-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="min-h-[44px] rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="rep-end" className="mb-1 block text-xs font-semibold text-stone">
                Hasta
              </label>
              <input
                id="rep-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="min-h-[44px] rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="min-h-[44px] rounded-lg bg-ember px-5 py-2 text-sm font-semibold text-white hover:bg-ember/90 disabled:opacity-60"
            >
              {isPending ? 'Actualizando...' : 'Aplicar rango'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyPreset('7d')}
              disabled={isPending}
              className="min-h-[44px] rounded-lg border border-ink/20 bg-paper-warm px-3 py-2 text-xs font-semibold text-ink hover:bg-ink/5"
            >
              Últimos 7 días
            </button>
            <button
              type="button"
              onClick={() => applyPreset('30d')}
              disabled={isPending}
              className="min-h-[44px] rounded-lg border border-ink/20 bg-paper-warm px-3 py-2 text-xs font-semibold text-ink hover:bg-ink/5"
            >
              Últimos 30 días
            </button>
            <button
              type="button"
              onClick={() => applyPreset('month')}
              disabled={isPending}
              className="min-h-[44px] rounded-lg border border-ink/20 bg-paper-warm px-3 py-2 text-xs font-semibold text-ink hover:bg-ink/5"
            >
              Este mes
            </button>
          </div>
        </form>

        {errorMsg && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
          >
            <IconAlertTriangle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </section>

      {/* KPIs resumen */}
      <section aria-label="Indicadores clave del período" className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-xl border border-ink/10 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone">
            <IconCalendar className="h-4 w-4 text-ember" />
            <span>Total reservas</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">{stats.totalReservations}</p>
          <p className="mt-0.5 text-xs text-stone">{demand.totalReservations} activas/no canceladas</p>
        </div>

        <div className="rounded-xl border border-ink/10 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone">
            <IconUsers className="h-4 w-4 text-ok" />
            <span>Comensales totales</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">{stats.totalGuests}</p>
          <p className="mt-0.5 text-xs text-stone">Promedio {demand.averagePartySize} pers./reserva</p>
        </div>

        <div className="rounded-xl border border-ink/10 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone">
            <IconCheckCircle className="h-4 w-4 text-moss" />
            <span>Por servicio</span>
          </div>
          <div className="mt-2 space-y-1 text-xs text-ink">
            {demand.byService.map((s) => (
              <div key={s.service} className="flex items-center justify-between">
                <span>{SERVICE_LABELS[s.service]}</span>
                <strong>
                  {s.count} ({s.guests} p.)
                </strong>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-warn/30 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-warn">
            <IconAlertTriangle className="h-4 w-4" />
            <span>No presentados</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-warn">{noShow.noShowCount}</p>
          <p className="mt-0.5 text-xs text-stone">{noShow.noShowRate}% del total</p>
        </div>

        <div className="rounded-xl border border-danger/30 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-danger">
            <IconXCircle className="h-4 w-4" />
            <span>Canceladas</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-danger">{noShow.cancelledCount}</p>
          <p className="mt-0.5 text-xs text-stone">
            {noShow.cancellationRate}% · {noShow.lostGuests} comensales perdidos
          </p>
        </div>
      </section>

      {/* Reservas por día (Tabla + Gráfico de barras CSS) */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-ink/10 bg-white">
          <div className="flex items-center gap-2 border-b border-ink/10 bg-paper-warm px-4 py-3">
            <IconChart className="h-4 w-4 text-ember" />
            <h2 className="text-sm font-semibold text-ink">Reservas por día</h2>
          </div>

          <div className="max-h-96 overflow-y-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Cantidad de reservas y comensales por fecha</caption>
              <thead className="sticky top-0 border-b border-ink/10 bg-white text-xs font-semibold uppercase tracking-wide text-stone">
                <tr>
                  <th scope="col" className="px-4 py-2.5">Fecha</th>
                  <th scope="col" className="px-4 py-2.5">Volumen</th>
                  <th scope="col" className="px-4 py-2.5 text-right">Reservas</th>
                  <th scope="col" className="px-4 py-2.5 text-right">Personas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {stats.byDay.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-stone">
                      Sin reservas en el período seleccionado.
                    </td>
                  </tr>
                ) : (
                  stats.byDay.map((day) => {
                    const widthPct =
                      maxByDayCount > 0 ? Math.max(6, Math.round((day.count / maxByDayCount) * 100)) : 0;

                    return (
                      <tr key={day.key}>
                        <td className="px-4 py-2.5 whitespace-nowrap text-xs font-medium capitalize text-ink">
                          {formatDateShortBo(day.key)}
                        </td>
                        <td className="w-1/2 px-4 py-2.5">
                          <div className="h-3 w-full overflow-hidden rounded-full bg-paper-warm">
                            <div
                              className="h-full rounded-full bg-ember transition-all"
                              style={{ width: `${widthPct}%` }}
                              aria-hidden="true"
                            />
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-ink">
                          {day.count}
                        </td>
                        <td className="px-4 py-2.5 text-right text-xs text-stone">
                          {day.guests}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mapa de calor por hora pico */}
        <div className="overflow-hidden rounded-xl border border-ink/10 bg-white">
          <div className="flex items-center justify-between border-b border-ink/10 bg-paper-warm px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Horas pico (mapa de calor)</h2>
            <span className="text-xs text-stone">Hora Bolivia</span>
          </div>

          <div className="max-h-96 overflow-y-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Concentración de reservas por franja horaria</caption>
              <thead className="sticky top-0 border-b border-ink/10 bg-white text-xs font-semibold uppercase tracking-wide text-stone">
                <tr>
                  <th scope="col" className="px-4 py-2.5">Franja</th>
                  <th scope="col" className="px-4 py-2.5">Intensidad</th>
                  <th scope="col" className="px-4 py-2.5 text-right">Reservas</th>
                  <th scope="col" className="px-4 py-2.5 text-right">Comensales</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {stats.byHour.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-stone">
                      Sin datos horarios en este rango.
                    </td>
                  </tr>
                ) : (
                  stats.byHour.map((hour) => {
                    const pct =
                      maxByHourCount > 0 ? Math.round((hour.count / maxByHourCount) * 100) : 0;

                    return (
                      <tr key={hour.key}>
                        <td className="px-4 py-2.5 font-mono text-xs font-semibold text-ink">
                          {hour.key}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`inline-flex min-w-[72px] items-center justify-center rounded-md px-2.5 py-1 text-xs font-semibold ${getHeatmapTone(
                              hour.count,
                              maxByHourCount
                            )}`}
                          >
                            {pct}% pico
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-ink">
                          {hour.count}
                        </td>
                        <td className="px-4 py-2.5 text-right text-xs text-stone">
                          {hour.guests}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Desglose por canal y por día de semana */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-ink/10 bg-white">
          <div className="border-b border-ink/10 bg-paper-warm px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Distribución por canal</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Reservas agrupadas por canal de origen</caption>
              <thead className="border-b border-ink/10 bg-white text-xs font-semibold uppercase tracking-wide text-stone">
                <tr>
                  <th scope="col" className="px-4 py-2.5">Canal</th>
                  <th scope="col" className="px-4 py-2.5">Participación</th>
                  <th scope="col" className="px-4 py-2.5 text-right">Reservas</th>
                  <th scope="col" className="px-4 py-2.5 text-right">Personas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {stats.byChannel.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-stone">
                      Sin registros por canal.
                    </td>
                  </tr>
                ) : (
                  stats.byChannel.map((entry) => {
                    const barPct =
                      maxByChannelCount > 0
                        ? Math.max(8, Math.round((entry.count / maxByChannelCount) * 100))
                        : 0;
                    const sharePct =
                      stats.totalReservations > 0
                        ? Math.round((entry.count / stats.totalReservations) * 100)
                        : 0;

                    return (
                      <tr key={entry.key}>
                        <td className="px-4 py-2.5 font-medium text-ink">
                          {getChannelLabel(entry.key)}
                        </td>
                        <td className="w-1/2 px-4 py-2.5">
                          <div className="flex items-center gap-2">
                            <div className="h-3 flex-1 overflow-hidden rounded-full bg-paper-warm">
                              <div
                                className="h-full rounded-full bg-moss"
                                style={{ width: `${barPct}%` }}
                                aria-hidden="true"
                              />
                            </div>
                            <span className="w-10 text-right text-xs text-stone">{sharePct}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-ink">
                          {entry.count}
                        </td>
                        <td className="px-4 py-2.5 text-right text-xs text-stone">
                          {entry.guests}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Estados + demanda semanal */}
        <div className="overflow-hidden rounded-xl border border-ink/10 bg-white">
          <div className="border-b border-ink/10 bg-paper-warm px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Estados y demanda por día de semana</h2>
          </div>

          <div className="grid grid-cols-1 divide-y divide-ink/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="px-4 pt-3 pb-1 text-left text-xs font-semibold uppercase tracking-wide text-stone">
                  Por estado
                </caption>
                <thead className="border-b border-ink/10 text-xs text-stone">
                  <tr>
                    <th scope="col" className="px-4 py-2">Estado</th>
                    <th scope="col" className="px-4 py-2 text-right">Cant.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {stats.byStatus.map((s) => (
                    <tr key={s.key}>
                      <td className="px-4 py-2 text-xs font-medium text-ink">
                        {getStatusLabel(s.key)}
                      </td>
                      <td className="px-4 py-2 text-right text-xs font-semibold text-ink">
                        {s.count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="px-4 pt-3 pb-1 text-left text-xs font-semibold uppercase tracking-wide text-stone">
                  Por día de semana
                </caption>
                <thead className="border-b border-ink/10 text-xs text-stone">
                  <tr>
                    <th scope="col" className="px-4 py-2">Día</th>
                    <th scope="col" className="px-4 py-2 text-right">Res.</th>
                    <th scope="col" className="px-4 py-2 text-right">Pers.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {demand.byWeekday.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-4 text-center text-xs text-stone">
                        Sin datos activos.
                      </td>
                    </tr>
                  ) : (
                    demand.byWeekday.map((wd) => (
                      <tr key={wd.weekday}>
                        <td className="px-4 py-2 text-xs font-medium text-ink">{wd.label}</td>
                        <td className="px-4 py-2 text-right text-xs font-semibold text-ink">
                          {wd.count}
                        </td>
                        <td className="px-4 py-2 text-right text-xs text-stone">{wd.guests}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Cancelaciones y No presentados */}
      <section className="overflow-hidden rounded-xl border border-ink/10 bg-white">
        <div className="flex flex-col gap-1 border-b border-ink/10 bg-paper-warm px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-semibold text-ink">
            Detalle de cancelaciones y no presentados
          </h2>
          <div className="flex flex-wrap gap-3 text-xs text-stone">
            {noShow.byChannel.map((c) => (
              <span key={c.channel}>
                {getChannelLabel(c.channel)}: {c.noShows} aus. / {c.cancelled} canc. (de {c.total})
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              Listado de reservas canceladas o marcadas como no presentado
            </caption>
            <thead className="border-b border-ink/10 bg-white text-xs font-semibold uppercase tracking-wide text-stone">
              <tr>
                <th scope="col" className="px-4 py-2.5">Código</th>
                <th scope="col" className="px-4 py-2.5">Fecha y hora</th>
                <th scope="col" className="px-4 py-2.5">Comensal</th>
                <th scope="col" className="px-4 py-2.5">Celular</th>
                <th scope="col" className="px-4 py-2.5">Personas</th>
                <th scope="col" className="px-4 py-2.5">Canal</th>
                <th scope="col" className="px-4 py-2.5">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {noShow.items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-stone">
                    No hubo cancelaciones ni ausencias en este período.
                  </td>
                </tr>
              ) : (
                noShow.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold text-ink">
                      {item.code}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-xs text-ink">
                      {formatDateTimeBo(item.startsAt)}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-ink">{item.guestName}</td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-xs text-stone">
                      {formatPhoneDisplay(item.guestPhone)}
                    </td>
                    <td className="px-4 py-2.5 text-ink">{item.partySize}</td>
                    <td className="px-4 py-2.5 text-xs text-stone">
                      {getChannelLabel(item.channel)}
                    </td>
                    <td className="px-4 py-2.5">
                      <ReservationStatusBadge status={item.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
