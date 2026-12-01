import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAuth } from '@/lib/auth/guards';
import { getReservations } from '@/actions/admin-reservations';
import { getTables } from '@/actions/admin-tables';
import {
  AREA_LABELS,
  formatDateLongBo,
  formatDateShortBo,
  getLaPazDateKey,
  getLaPazTimeHHMM,
  getTodayLaPazISO,
  isTimestampActiveOrFuture,
} from '@/lib/admin-constants';
import { formatPhoneDisplay } from '@/lib/phone';
import { whatsappContactUrl } from '@/lib/whatsapp';
import {
  FloorStatusBadge,
  ReservationStatusBadge,
} from '@/components/admin/StatusBadge';
import {
  IconAlertTriangle,
  IconCalendar,
  IconCheckCircle,
  IconClock,
  IconPlus,
  IconSparkle,
  IconTable,
  IconUsers,
  IconUtensils,
  IconWhatsApp,
} from '@/components/admin/Icons';

export const metadata: Metadata = {
  title: 'Resumen',
};

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const staff = await requireAuth();
  const today = getTodayLaPazISO();

  const [resResult, tablesResult] = await Promise.all([
    getReservations({}),
    getTables(),
  ]);

  const allReservations = resResult.success ? (resResult.data ?? []) : [];
  const reservations = allReservations.filter(
    (r) => getLaPazDateKey(r.startsAt) === today
  );
  const tables = tablesResult.success ? (tablesResult.data ?? []) : [];
  const activeTables = tables.filter((t) => t.isActive);

  const totalPendingGlobal = allReservations.filter(
    (r) => r.status === 'pendiente' && isTimestampActiveOrFuture(r.endsAt)
  ).length;

  const counts = {
    confirmada: reservations.filter((r) => r.status === 'confirmada').length,
    pendiente: reservations.filter((r) => r.status === 'pendiente').length,
    sentada: reservations.filter((r) => r.status === 'sentada').length,
    finalizada: reservations.filter((r) => r.status === 'finalizada').length,
    no_presentado: reservations.filter((r) => r.status === 'no_presentado').length,
  };

  const totalGuestsToday = reservations
    .filter((r) => r.status !== 'cancelada' && r.status !== 'no_presentado')
    .reduce((acc, r) => acc + r.partySize, 0);

  const upcomingReservations = allReservations
    .filter((r) => (r.status === 'pendiente' || r.status === 'confirmada') && isTimestampActiveOrFuture(r.endsAt))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .slice(0, 8);

  const tableCounts = {
    libre: activeTables.filter((t) => t.effectiveStatus === 'libre').length,
    reservada: activeTables.filter((t) => t.effectiveStatus === 'reservada').length,
    ocupada: activeTables.filter((t) => t.effectiveStatus === 'ocupada').length,
    pendiente_preparacion: activeTables.filter(
      (t) => t.effectiveStatus === 'pendiente_preparacion'
    ).length,
    fuera_de_servicio: tables.filter(
      (t) => t.effectiveStatus === 'fuera_de_servicio'
    ).length,
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 border-b border-ink/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Resumen de hoy</h1>
          <p className="text-sm capitalize text-stone">
            {formatDateLongBo(today)} · {reservations.length} reservas registradas ({totalGuestsToday} comensales activos)
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/reservas?nueva=1"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-ember px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-ember/90"
          >
            <IconPlus className="h-4 w-4" />
            <span>Nueva reserva</span>
          </Link>
          <Link
            href="/admin/mesas"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-ink/20 bg-white px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-paper-warm"
          >
            <IconTable className="h-4 w-4" />
            <span>Ver mesas</span>
          </Link>
        </div>
      </header>

      {(resResult.error || tablesResult.error) && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          <IconAlertTriangle className="h-4 w-4 shrink-0" />
          <span>{resResult.error ?? tablesResult.error}</span>
        </div>
      )}

      {totalPendingGlobal > 0 && (
        <div className="flex flex-col gap-2 rounded-xl border border-warn/35 bg-warn/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm font-medium text-warn">
            <IconClock className="h-4 w-4 shrink-0" />
            <span>
              Tienes {totalPendingGlobal}{' '}
              {totalPendingGlobal === 1 ? 'reserva pendiente' : 'reservas pendientes'} de confirmación o asignación de mesa.
            </span>
          </div>
          <Link
            href="/admin/reservas"
            className="inline-flex min-h-[36px] items-center rounded-lg bg-warn px-3 py-1.5 text-xs font-semibold text-white hover:bg-warn/90"
          >
            Revisar pendientes
          </Link>
        </div>
      )}

      {/* Métricas de reservas de hoy */}
      <section aria-labelledby="resumen-reservas-heading">
        <h2 id="resumen-reservas-heading" className="mb-3 text-sm font-semibold uppercase tracking-wide text-stone">
          Reservas de hoy por estado
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-xl border border-ok/25 bg-white p-4">
            <div className="flex items-center gap-2 text-ok">
              <IconCheckCircle className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase">Confirmadas</span>
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">
              {counts.confirmada}
            </p>
          </div>

          <div className="rounded-xl border border-warn/30 bg-white p-4">
            <div className="flex items-center gap-2 text-warn">
              <IconClock className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase">Pendientes</span>
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">
              {counts.pendiente}
            </p>
          </div>

          <div className="rounded-xl border border-ember/30 bg-white p-4">
            <div className="flex items-center gap-2 text-ember">
              <IconUsers className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase">Sentadas</span>
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">
              {counts.sentada}
            </p>
          </div>

          <div className="rounded-xl border border-stone/25 bg-white p-4">
            <div className="flex items-center gap-2 text-stone">
              <IconCheckCircle className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase">Finalizadas</span>
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">
              {counts.finalizada}
            </p>
          </div>

          <div className="rounded-xl border border-danger/25 bg-white p-4">
            <div className="flex items-center gap-2 text-danger">
              <IconAlertTriangle className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase">No presentados</span>
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-ink">
              {counts.no_presentado}
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Próximas reservas */}
        <section
          aria-labelledby="proximas-reservas-heading"
          className="rounded-xl border border-ink/12 bg-white p-4 sm:p-5 lg:col-span-2"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 id="proximas-reservas-heading" className="text-base font-semibold text-ink">
              Próximas reservas
            </h2>
            <Link
              href="/admin/reservas"
              className="inline-flex min-h-[44px] items-center px-2 text-sm font-semibold text-ember hover:underline"
            >
              Ver todas
            </Link>
          </div>

          {upcomingReservations.length === 0 ? (
            <p className="rounded-lg bg-paper px-4 py-6 text-center text-sm text-stone">
              No hay reservas pendientes o confirmadas próximas.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">
                  Próximas reservas ordenadas por fecha y hora
                </caption>
                <thead>
                  <tr className="border-b border-ink/10 text-xs uppercase text-stone">
                    <th scope="col" className="py-2 pr-3 font-semibold">Fecha / Hora</th>
                    <th scope="col" className="py-2 pr-3 font-semibold">Huésped</th>
                    <th scope="col" className="py-2 pr-3 font-semibold">Pers.</th>
                    <th scope="col" className="py-2 pr-3 font-semibold">Mesa</th>
                    <th scope="col" className="py-2 pr-3 font-semibold">Estado</th>
                    <th scope="col" className="py-2 text-right font-semibold">Contacto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {upcomingReservations.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-3 whitespace-nowrap">
                        <div className="font-semibold tabular-nums text-ink">
                          {getLaPazTimeHHMM(r.startsAt)}
                        </div>
                        <div className="text-xs capitalize text-stone">
                          {formatDateShortBo(r.startsAt)}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-ink">{r.guestName}</div>
                        <div className="text-xs text-stone">
                          {r.code} · {formatPhoneDisplay(r.guestPhone)}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 tabular-nums font-medium text-ink">
                        {r.partySize}
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-ink">
                        {r.assignedTable
                          ? `${r.assignedTable.code} (${AREA_LABELS[r.assignedTable.area]})`
                          : 'Por asignar'}
                      </td>
                      <td className="py-2.5 pr-3">
                        <ReservationStatusBadge status={r.status} />
                      </td>
                      <td className="py-2.5 text-right">
                        <a
                          href={whatsappContactUrl(
                            r.guestPhone,
                            `Hola ${r.guestName}, te escribimos de Casa Umbral por tu reserva ${r.code}.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Contactar por WhatsApp a ${r.guestName}`}
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-ok/30 bg-ok/10 px-2.5 text-xs font-semibold text-ok hover:bg-ok/20"
                        >
                          <IconWhatsApp className="h-4 w-4" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Estado de mesas y accesos rápidos */}
        <div className="space-y-6">
          <section
            aria-labelledby="estado-mesas-heading"
            className="rounded-xl border border-ink/12 bg-white p-4 sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 id="estado-mesas-heading" className="text-base font-semibold text-ink">
                Estado de mesas ({activeTables.length} activas)
              </h2>
              <Link
                href="/admin/mesas"
                className="inline-flex min-h-[44px] items-center px-2 text-sm font-semibold text-ember hover:underline"
              >
                Abrir piso
              </Link>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-lg border border-ink/10 bg-paper/60 px-3 py-2.5">
                <FloorStatusBadge status="libre" />
                <span className="text-lg font-semibold tabular-nums text-ink">
                  {tableCounts.libre}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-ink/10 bg-paper/60 px-3 py-2.5">
                <FloorStatusBadge status="reservada" />
                <span className="text-lg font-semibold tabular-nums text-ink">
                  {tableCounts.reservada}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-ink/10 bg-paper/60 px-3 py-2.5">
                <FloorStatusBadge status="ocupada" />
                <span className="text-lg font-semibold tabular-nums text-ink">
                  {tableCounts.ocupada}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-ink/10 bg-paper/60 px-3 py-2.5">
                <FloorStatusBadge status="pendiente_preparacion" />
                <span className="text-lg font-semibold tabular-nums text-ink">
                  {tableCounts.pendiente_preparacion}
                </span>
              </div>
              {tableCounts.fuera_de_servicio > 0 && (
                <div className="flex items-center justify-between rounded-lg border border-ink/10 bg-paper/60 px-3 py-2.5">
                  <FloorStatusBadge status="fuera_de_servicio" />
                  <span className="text-lg font-semibold tabular-nums text-ink">
                    {tableCounts.fuera_de_servicio}
                  </span>
                </div>
              )}
            </div>
          </section>

          <section
            aria-labelledby="accesos-rapidos-heading"
            className="rounded-xl border border-ink/12 bg-white p-4 sm:p-5"
          >
            <h2 id="accesos-rapidos-heading" className="mb-3 text-base font-semibold text-ink">
              Accesos rápidos
            </h2>
            <div className="grid gap-2">
              <Link
                href="/admin/reservas"
                className="flex min-h-[44px] items-center gap-2.5 rounded-lg border border-ink/15 px-3.5 py-2 text-sm font-semibold text-ink hover:bg-paper"
              >
                <IconCalendar className="h-4 w-4 text-ember" />
                <span>Agenda y lista de espera</span>
              </Link>
              <Link
                href="/admin/menu"
                className="flex min-h-[44px] items-center gap-2.5 rounded-lg border border-ink/15 px-3.5 py-2 text-sm font-semibold text-ink hover:bg-paper"
              >
                <IconUtensils className="h-4 w-4 text-ember" />
                <span>Marcar platos agotados hoy</span>
              </Link>
              {staff.role === 'admin_general' && (
                <Link
                  href="/admin/reportes"
                  className="flex min-h-[44px] items-center gap-2.5 rounded-lg border border-ink/15 px-3.5 py-2 text-sm font-semibold text-ink hover:bg-paper"
                >
                  <IconSparkle className="h-4 w-4 text-ember" />
                  <span>Reportes y demanda</span>
                </Link>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
