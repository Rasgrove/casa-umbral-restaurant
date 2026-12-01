'use client';

import { useMemo, useState, useTransition } from 'react';
import {
  assignTablesToReservation,
  createManualReservation,
  getMonthlyReservationCounts,
  getReservationById,
  getReservations,
  getWaitlist,
  transitionReservation,
  updateWaitlistStatus,
  type AdminReservationDetail,
  type AdminReservationItem,
  type MonthlyDayCount,
  type ReservationChannel,
  type ReservationStatus,
  type WaitlistItem,
  type WaitlistStatus,
} from '@/actions/admin-reservations';
import type { DiningTableItem } from '@/actions/admin-tables';
import type { StaffRole } from '@/lib/auth/guards';
import {
  AREA_LABELS,
  CHANNEL_LABELS,
  RESERVATION_STATUS_LABELS,
  SERVICE_LABELS,
  formatDateLongBo,
  formatDateShortBo,
  formatDateTimeBo,
  getCurrentMonthLaPaz,
  getLaPazTimeHHMM,
  getTodayLaPazISO,
} from '@/lib/admin-constants';
import { formatPhoneDisplay } from '@/lib/phone';
import { whatsappContactUrl } from '@/lib/whatsapp';
import {
  ReservationStatusBadge,
  WaitlistStatusBadge,
} from './StatusBadge';
import {
  IconAlertTriangle,
  IconCalendar,
  IconCheckCircle,
  IconClose,
  IconPlus,
  IconUsers,
  IconWhatsApp,
} from './Icons';

interface ReservationsClientProps {
  initialDate: string;
  initialReservations: AdminReservationItem[];
  initialWaitlist: WaitlistItem[];
  initialMonthCounts: MonthlyDayCount[];
  tables: DiningTableItem[];
  userRole?: StaffRole;
  openCreateInitially?: boolean;
}

type ActiveTab = 'lista' | 'calendario' | 'dia' | 'espera';

const LUNCH_SLOTS = ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00'];
const DINNER_SLOTS = ['19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30'];
const ALL_SLOTS = [...LUNCH_SLOTS, ...DINNER_SLOTS];

const ALLOWED_TRANSITIONS: Record<ReservationStatus, ReservationStatus[]> = {
  pendiente: ['confirmada', 'cancelada'],
  confirmada: ['sentada', 'no_presentado', 'cancelada'],
  sentada: ['finalizada'],
  finalizada: [],
  cancelada: [],
  no_presentado: [],
};

const WEEKDAY_HEADERS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function slotToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function isPossibleNoShow(r: AdminReservationItem): boolean {
  if (r.status !== 'confirmada') return false;
  const startMs = new Date(r.startsAt).getTime();
  return Date.now() > startMs + 15 * 60 * 1000;
}

export function ReservationsClient({
  initialDate,
  initialReservations,
  initialWaitlist,
  initialMonthCounts,
  tables,
  userRole = 'admin_menu_reservas',
  openCreateInitially = false,
}: ReservationsClientProps) {
  const isGeneralAdmin = userRole === 'admin_general';
  const [tab, setTab] = useState<ActiveTab>('lista');
  const [selectedDate, setSelectedDate] = useState<string>(initialDate);
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | ''>('');
  const [serviceFilter, setServiceFilter] = useState<'almuerzo' | 'cena' | ''>('');
  const [searchQuery, setSearchQuery] = useState('');

  const [reservations, setReservations] = useState<AdminReservationItem[]>(initialReservations);
  const [waitlist, setWaitlist] = useState<WaitlistItem[]>(initialWaitlist);
  const [currentMonth, setCurrentMonth] = useState<string>(getCurrentMonthLaPaz());
  const [monthCounts, setMonthCounts] = useState<MonthlyDayCount[]>(initialMonthCounts);

  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  // Modal crear reserva manual
  const [showCreateModal, setShowCreateModal] = useState(openCreateInitially);
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestPhone, setNewGuestPhone] = useState('');
  const [newGuestEmail, setNewGuestEmail] = useState('');
  const [newPartySize, setNewPartySize] = useState(2);
  const [newAreaPref, setNewAreaPref] = useState<'salon' | 'terraza' | ''>('');
  const [newService, setNewService] = useState<'almuerzo' | 'cena'>('cena');
  const [newDate, setNewDate] = useState(initialDate || getTodayLaPazISO());
  const [newTime, setNewTime] = useState('20:00');
  const [newChannel, setNewChannel] = useState<'whatsapp' | 'telefono' | 'instagram' | 'presencial'>('whatsapp');
  const [newTableId, setNewTableId] = useState<string>('');
  const [newSeatNow, setNewSeatNow] = useState(false);
  const [newNotes, setNewNotes] = useState('');

  // Modal confirmación de transición
  const [pendingTransition, setPendingTransition] = useState<{
    reservation: AdminReservationItem;
    newStatus: ReservationStatus;
  } | null>(null);
  const [transitionTableId, setTransitionTableId] = useState<string>('');
  const [transitionNotes, setTransitionNotes] = useState('');

  // Modal detalle reserva
  const [detailModal, setDetailModal] = useState<AdminReservationDetail | null>(null);
  const [joinTableIds, setJoinTableIds] = useState<number[]>([]);

  const activeTables = useMemo(
    () => tables.filter((t) => t.isActive),
    [tables]
  );

  function loadReservations(overrides?: {
    date?: string;
    status?: ReservationStatus | '';
    service?: 'almuerzo' | 'cena' | '';
    search?: string;
  }) {
    const nextDate = overrides?.date !== undefined ? overrides.date : selectedDate;
    const nextStatus = overrides?.status !== undefined ? overrides.status : statusFilter;
    const nextService = overrides?.service !== undefined ? overrides.service : serviceFilter;
    const nextSearch = overrides?.search !== undefined ? overrides.search : searchQuery;

    startTransition(async () => {
      const res = await getReservations({
        date: nextDate || undefined,
        status: nextStatus || undefined,
        service: nextService || undefined,
        search: nextSearch.trim() || undefined,
      });
      if (res.success && res.data) {
        setReservations(res.data);
      } else {
        setFeedback({ type: 'error', text: res.error ?? 'Error al cargar reservas.' });
      }
    });
  }

  function loadMonth(ym: string) {
    setCurrentMonth(ym);
    startTransition(async () => {
      const res = await getMonthlyReservationCounts(ym);
      if (res.success && res.data) {
        setMonthCounts(res.data);
      } else {
        setFeedback({ type: 'error', text: res.error ?? 'Error al cargar calendario.' });
      }
    });
  }

  function loadWaitlistForDate(dateStr?: string) {
    startTransition(async () => {
      const res = await getWaitlist(dateStr || undefined);
      if (res.success && res.data) {
        setWaitlist(res.data);
      } else {
        setFeedback({ type: 'error', text: res.error ?? 'Error al cargar lista de espera.' });
      }
    });
  }

  function handleSelectDayFromCalendar(dateStr: string) {
    setSelectedDate(dateStr);
    setTab('dia');
    loadReservations({ date: dateStr });
  }

  function handleOpenDetail(id: number) {
    startTransition(async () => {
      const res = await getReservationById(id);
      if (res.success && res.data) {
        setDetailModal(res.data);
        setJoinTableIds(res.data.assignedTables.map((t) => t.tableId));
      } else {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudo abrir el detalle.' });
      }
    });
  }

  function handleSaveJoinedTables() {
    if (!detailModal || joinTableIds.length === 0) return;
    startTransition(async () => {
      const res = await assignTablesToReservation(detailModal.id, joinTableIds);
      if (!res.success) {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudieron unir las mesas.' });
        return;
      }
      setFeedback({
        type: 'ok',
        text: `Mesas asignadas correctamente a la reserva ${detailModal.code}.`,
      });
      loadReservations();
      const refreshed = await getReservationById(detailModal.id);
      if (refreshed.success && refreshed.data) {
        setDetailModal(refreshed.data);
        setJoinTableIds(refreshed.data.assignedTables.map((t) => t.tableId));
      }
    });
  }

  function openTransitionConfirm(reservation: AdminReservationItem, newStatus: ReservationStatus) {
    setPendingTransition({ reservation, newStatus });
    setTransitionTableId(
      reservation.assignedTable ? String(reservation.assignedTable.tableId) : ''
    );
    setTransitionNotes('');
  }

  function handleConfirmTransition() {
    if (!pendingTransition) return;
    const { reservation, newStatus } = pendingTransition;
    const chosenTableId =
      transitionTableId && !reservation.assignedTable
        ? Number(transitionTableId)
        : undefined;

    startTransition(async () => {
      const res = await transitionReservation(
        reservation.id,
        newStatus,
        transitionNotes.trim() || undefined,
        chosenTableId
      );
      if (!res.success) {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudo cambiar el estado.' });
        return;
      }
      setPendingTransition(null);
      setFeedback({
        type: 'ok',
        text: `Reserva ${reservation.code} actualizada a ${RESERVATION_STATUS_LABELS[newStatus]}.`,
      });
      loadReservations();
      if (detailModal?.id === reservation.id) {
        const refreshed = await getReservationById(reservation.id);
        if (refreshed.success && refreshed.data) setDetailModal(refreshed.data);
      }
    });
  }

  function handleCreateManual(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const res = await createManualReservation({
        guestName: newGuestName,
        guestPhone: newGuestPhone,
        guestEmail: newGuestEmail || undefined,
        partySize: Number(newPartySize),
        areaPreference: newAreaPref || undefined,
        service: newService,
        date: newDate,
        time: newTime,
        channel: newChannel,
        tableId: newTableId ? Number(newTableId) : undefined,
        seatImmediately: newSeatNow,
        notes: newNotes || undefined,
      });

      if (!res.success || !res.data) {
        setFeedback({ type: 'error', text: res.error ?? 'No se pudo crear la reserva.' });
        return;
      }

      setShowCreateModal(false);
      setNewGuestName('');
      setNewGuestPhone('');
      setNewGuestEmail('');
      setNewNotes('');
      setNewTableId('');
      setNewSeatNow(false);

      setSelectedDate(newDate);
      const baseText = `Reserva ${res.data.code} creada (${RESERVATION_STATUS_LABELS[res.data.status]}).`;
      setFeedback({
        type: 'ok',
        text: res.data.warning ? `${baseText} ${res.data.warning}` : baseText,
      });
      loadReservations({ date: newDate });
    });
  }

  function handleWaitlistStatus(id: number, status: WaitlistStatus) {
    startTransition(async () => {
      const res = await updateWaitlistStatus(id, status);
      if (!res.success) {
        setFeedback({ type: 'error', text: res.error ?? 'Error al actualizar lista de espera.' });
        return;
      }
      setWaitlist((prev) => prev.map((w) => (w.id === id ? { ...w, status } : w)));
      setFeedback({ type: 'ok', text: 'Estado en lista de espera actualizado.' });
    });
  }

  // Cálculos para calendario mensual
  const calendarDays = useMemo(() => {
    const [year, month] = currentMonth.split('-').map(Number);
    const firstDay = new Date(Date.UTC(year, month - 1, 1));
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const startWeekday = firstDay.getUTCDay() === 0 ? 7 : firstDay.getUTCDay(); // 1..7

    const countMap = new Map(monthCounts.map((c) => [c.date, c]));
    const cells: Array<{
      date: string | null;
      dayNum: number | null;
      counts: MonthlyDayCount | null;
      isMonday: boolean;
    }> = [];

    for (let i = 1; i < startWeekday; i++) {
      cells.push({ date: null, dayNum: null, counts: null, isMonday: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${currentMonth}-${String(d).padStart(2, '0')}`;
      const wd = new Date(Date.UTC(year, month - 1, d)).getUTCDay();
      cells.push({
        date: dateStr,
        dayNum: d,
        counts: countMap.get(dateStr) ?? null,
        isMonday: wd === 1,
      });
    }
    return cells;
  }, [currentMonth, monthCounts]);

  function shiftMonth(delta: number) {
    const [y, m] = currentMonth.split('-').map(Number);
    const d = new Date(Date.UTC(y, m - 1 + delta, 1));
    const nextYm = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    loadMonth(nextYm);
  }

  // Ocupación por día: reservas activas (no canceladas/no_presentado) con mesa asignada vs sin mesa
  const dayReservations = useMemo(
    () =>
      reservations.filter(
        (r) => r.status !== 'cancelada' && r.status !== 'no_presentado'
      ),
    [reservations]
  );

  const unassignedDayReservations = useMemo(
    () => dayReservations.filter((r) => !r.assignedTable),
    [dayReservations]
  );

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 border-b border-ink/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Reservas</h1>
          <p className="text-sm text-stone">
            Gestión de agenda, ocupación de mesas por horario y lista de espera.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-ember px-4 py-2 text-sm font-semibold text-white hover:bg-ember/90"
        >
          <IconPlus className="h-4 w-4" />
          <span>Nueva reserva manual</span>
        </button>
      </header>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium ${
            feedback.type === 'error'
              ? 'border-danger/35 bg-danger/10 text-danger'
              : 'border-ok/35 bg-ok/10 text-ok'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'error' ? (
              <IconAlertTriangle className="h-4 w-4 shrink-0" />
            ) : (
              <IconCheckCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Cerrar notificación"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md hover:bg-black/5"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Pestañas de vista */}
      <div
        role="tablist"
        aria-label="Vistas de reservas"
        className="flex flex-wrap gap-2 border-b border-ink/10 pb-3"
      >
        {(
          [
            { id: 'lista', label: 'Lista' },
            { id: 'calendario', label: 'Calendario mensual' },
            { id: 'dia', label: 'Grilla del día' },
            { id: 'espera', label: `Lista de espera (${waitlist.filter((w) => w.status === 'activa').length})` },
          ] as Array<{ id: ActiveTab; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => {
              setTab(item.id);
              if (item.id === 'calendario') loadMonth(currentMonth);
              if (item.id === 'espera') loadWaitlistForDate();
              if (item.id === 'dia' && !selectedDate) {
                const today = getTodayLaPazISO();
                setSelectedDate(today);
                loadReservations({ date: today });
              }
            }}
            className={`min-h-[44px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              tab === item.id
                ? 'bg-night text-paper'
                : 'border border-ink/15 bg-white text-ink hover:bg-paper-warm'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Filtros compartidos para Lista y Grilla del día */}
      {(tab === 'lista' || tab === 'dia') && (
        <section
          aria-label="Filtros de reservas"
          className="grid gap-3 rounded-xl border border-ink/12 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <div>
            <label htmlFor="filter-date" className="block text-xs font-semibold uppercase text-stone">
              Fecha
            </label>
            <div className="mt-1 flex gap-1.5">
              <input
                id="filter-date"
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedDate(val);
                  loadReservations({ date: val });
                }}
                className="min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm text-ink"
              />
              {tab === 'lista' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate('');
                      loadReservations({ date: '' });
                    }}
                    className={`min-h-[44px] shrink-0 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                      !selectedDate
                        ? 'border-ember bg-ember text-white'
                        : 'border-ink/20 text-stone hover:bg-paper'
                    }`}
                  >
                    Todas
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const today = getTodayLaPazISO();
                      setSelectedDate(today);
                      loadReservations({ date: today });
                    }}
                    className={`min-h-[44px] shrink-0 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                      selectedDate === getTodayLaPazISO()
                        ? 'border-ember bg-ember text-white'
                        : 'border-ink/20 text-stone hover:bg-paper'
                    }`}
                  >
                    Hoy
                  </button>
                </>
              )}
            </div>
          </div>

          {tab === 'lista' && (
            <>
              <div>
                <label htmlFor="filter-status" className="block text-xs font-semibold uppercase text-stone">
                  Estado
                </label>
                <select
                  id="filter-status"
                  value={statusFilter}
                  onChange={(e) => {
                    const val = e.target.value as ReservationStatus | '';
                    setStatusFilter(val);
                    loadReservations({ status: val });
                  }}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm text-ink"
                >
                  <option value="">Todos</option>
                  {Object.entries(RESERVATION_STATUS_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-service" className="block text-xs font-semibold uppercase text-stone">
                  Servicio
                </label>
                <select
                  id="filter-service"
                  value={serviceFilter}
                  onChange={(e) => {
                    const val = e.target.value as 'almuerzo' | 'cena' | '';
                    setServiceFilter(val);
                    loadReservations({ service: val });
                  }}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm text-ink"
                >
                  <option value="">Almuerzo y cena</option>
                  <option value="almuerzo">Almuerzo</option>
                  <option value="cena">Cena</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="filter-search" className="block text-xs font-semibold uppercase text-stone">
                  Buscar (nombre, código o celular)
                </label>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    loadReservations();
                  }}
                  className="mt-1 flex gap-2"
                >
                  <input
                    id="filter-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ej. CU-7K4M o Ana"
                    className="min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm text-ink"
                  />
                  <button
                    type="submit"
                    disabled={isPending}
                    className="min-h-[44px] shrink-0 rounded-lg bg-night px-4 text-sm font-semibold text-paper hover:bg-night/90"
                  >
                    Buscar
                  </button>
                </form>
              </div>
            </>
          )}

          {tab === 'dia' && (
            <div className="flex items-end gap-2 sm:col-span-1 lg:col-span-4">
              <button
                type="button"
                onClick={() => {
                  const today = getTodayLaPazISO();
                  setSelectedDate(today);
                  loadReservations({ date: today });
                }}
                className="min-h-[44px] rounded-lg border border-ink/20 bg-paper px-3.5 text-sm font-semibold text-ink hover:bg-paper-warm"
              >
                Ir a hoy
              </button>
              <p className="py-2 text-sm capitalize text-stone">
                {selectedDate ? formatDateLongBo(selectedDate) : 'Selecciona una fecha'}
              </p>
            </div>
          )}
        </section>
      )}

      {/* TAB 1: LISTA */}
      {tab === 'lista' && (
        <section className="rounded-xl border border-ink/12 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Listado de reservas filtradas</caption>
              <thead className="bg-paper-warm/70 text-xs uppercase text-stone">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Fecha / Hora</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Huésped</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Pers.</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Mesa / Área</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Canal</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Estado</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {reservations.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-stone">
                      {isPending
                        ? 'Cargando reservas...'
                        : 'No hay reservas que coincidan con los filtros.'}
                    </td>
                  </tr>
                ) : (
                  reservations.map((r) => {
                    const nextActions = ALLOWED_TRANSITIONS[r.status];
                    return (
                      <tr key={r.id} className="hover:bg-paper/40">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-semibold tabular-nums text-ink">
                            {getLaPazTimeHHMM(r.startsAt)}
                          </div>
                          <div className="text-xs capitalize text-stone">
                            {formatDateShortBo(r.startsAt)} · {SERVICE_LABELS[r.service]}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(r.id)}
                            className="text-left font-semibold text-ink hover:text-ember hover:underline"
                          >
                            {r.guestName}
                          </button>
                          <div className="text-xs text-stone">
                            <span className="font-mono font-semibold text-ink/80">{r.code}</span> ·{' '}
                            {formatPhoneDisplay(r.guestPhone)}
                          </div>
                          {r.needsManualReview && (
                            <span className="mt-1 inline-block rounded bg-warn/15 px-1.5 py-0.5 text-[11px] font-semibold text-warn">
                              Requiere revisión manual
                            </span>
                          )}
                          {isPossibleNoShow(r) && (
                            <span className="mt-1 ml-1 inline-block rounded bg-danger/15 px-1.5 py-0.5 text-[11px] font-semibold text-danger">
                              Posible no presentado (&gt;15 min)
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 tabular-nums font-semibold">
                          {r.partySize}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {r.assignedTables.length > 0 ? (
                            <div>
                              <span className="font-semibold text-ink">
                                {r.assignedTables.map((t) => t.code).join(' + ')}
                              </span>
                              <div className="text-stone">
                                {AREA_LABELS[r.assignedTables[0].area]}
                              </div>
                            </div>
                          ) : (
                            <span className="text-warn font-medium">
                              Sin asignar {r.areaPreference ? `(${AREA_LABELS[r.areaPreference]})` : ''}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-stone">
                          {CHANNEL_LABELS[r.channel as ReservationChannel] ?? r.channel}
                        </td>
                        <td className="px-4 py-3">
                          <ReservationStatusBadge status={r.status} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {nextActions.map((nextStatus) => (
                              <button
                                key={nextStatus}
                                type="button"
                                onClick={() => openTransitionConfirm(r, nextStatus)}
                                className={`min-h-[44px] rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                                  nextStatus === 'confirmada' || nextStatus === 'sentada'
                                    ? 'bg-ember text-white hover:bg-ember/90'
                                    : nextStatus === 'finalizada'
                                      ? 'border border-ink/20 bg-white text-ink hover:bg-paper'
                                      : 'border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20'
                                }`}
                              >
                                {RESERVATION_STATUS_LABELS[nextStatus]}
                              </button>
                            ))}
                            <a
                              href={whatsappContactUrl(
                                r.guestPhone,
                                `Hola ${r.guestName}, te contactamos de Casa Umbral por tu reserva ${r.code}.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Enviar WhatsApp a ${r.guestName}`}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-ok/30 bg-ok/10 text-ok hover:bg-ok/20"
                            >
                              <IconWhatsApp className="h-4 w-4" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 2: CALENDARIO MENSUAL */}
      {tab === 'calendario' && (
        <section className="rounded-xl border border-ink/12 bg-white p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="min-h-[44px] rounded-lg border border-ink/20 px-4 text-sm font-semibold text-ink hover:bg-paper"
            >
              Mes anterior
            </button>
            <h2 className="text-lg font-semibold capitalize text-ink">
              {new Intl.DateTimeFormat('es-BO', {
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              }).format(new Date(`${currentMonth}-01T12:00:00Z`))}
            </h2>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="min-h-[44px] rounded-lg border border-ink/20 px-4 text-sm font-semibold text-ink hover:bg-paper"
            >
              Mes siguiente
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold uppercase text-stone">
            {WEEKDAY_HEADERS.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((cell, idx) => {
              if (!cell.date || !cell.dayNum) {
                return <div key={`empty-${idx}`} className="min-h-[84px] rounded-lg bg-paper/40" />;
              }

              const isToday = cell.date === getTodayLaPazISO();
              const total = cell.counts?.total ?? 0;

              return (
                <button
                  key={cell.date}
                  type="button"
                  onClick={() => handleSelectDayFromCalendar(cell.date!)}
                  className={`flex min-h-[84px] flex-col items-start justify-between rounded-lg border p-2 text-left transition-colors hover:border-ember ${
                    isToday
                      ? 'border-ember bg-ember/5'
                      : cell.isMonday
                        ? 'border-ink/10 bg-paper-warm/50 text-stone'
                        : 'border-ink/15 bg-white'
                  }`}
                >
                  <span className="text-sm font-semibold tabular-nums text-ink">
                    {cell.dayNum}
                  </span>
                  {cell.isMonday && total === 0 ? (
                    <span className="text-[11px] text-stone">Cerrado</span>
                  ) : total > 0 ? (
                    <div className="w-full space-y-0.5 text-[11px]">
                      <span className="block rounded bg-night px-1.5 py-0.5 font-semibold text-paper tabular-nums">
                        {total} res.
                      </span>
                      {(cell.counts?.pending ?? 0) > 0 && (
                        <span className="block font-semibold text-warn tabular-nums">
                          {cell.counts?.pending} pend.
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-[11px] text-stone/60">Sin reservas</span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: GRILLA DEL DÍA */}
      {tab === 'dia' && (
        <section className="space-y-4">
          {unassignedDayReservations.length > 0 && (
            <div className="rounded-xl border border-warn/35 bg-warn/10 p-4">
              <h2 className="text-sm font-semibold text-warn">
                Reservas sin mesa asignada ({unassignedDayReservations.length})
              </h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {unassignedDayReservations.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleOpenDetail(r.id)}
                    className="min-h-[44px] rounded-lg border border-warn/40 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-paper"
                  >
                    {getLaPazTimeHHMM(r.startsAt)} · {r.guestName} ({r.partySize}p) [{r.code}]
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-ink/12 bg-white overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-xs">
              <caption className="sr-only">
                Ocupación de mesas por franja horaria de 30 minutos
              </caption>
              <thead className="bg-paper-warm/80 text-stone">
                <tr>
                  <th scope="col" className="sticky left-0 z-10 bg-paper-warm px-3 py-2.5 text-left font-semibold">
                    Mesa
                  </th>
                  {ALL_SLOTS.map((slot) => (
                    <th
                      key={slot}
                      scope="col"
                      className={`border-l border-ink/10 px-1.5 py-2.5 text-center font-semibold tabular-nums ${
                        slot === '19:00' ? 'border-l-2 border-l-ink/30' : ''
                      }`}
                    >
                      {slot}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {activeTables.map((table) => {
                  const tableRes = dayReservations.filter(
                    (r) =>
                      r.assignedTables.some((t) => t.tableId === table.id) ||
                      r.assignedTable?.tableId === table.id
                  );

                  // Construir celdas con colSpan
                  const cells: React.ReactNode[] = [];
                  let i = 0;
                  while (i < ALL_SLOTS.length) {
                    const slot = ALL_SLOTS[i];
                    const slotMin = slotToMinutes(slot);
                    const match = tableRes.find((r) => {
                      const startMin = slotToMinutes(getLaPazTimeHHMM(r.startsAt));
                      return startMin === slotMin;
                    });

                    if (match) {
                      const startMin = slotToMinutes(getLaPazTimeHHMM(match.startsAt));
                      const endMin = slotToMinutes(getLaPazTimeHHMM(match.endsAt));
                      const slotsCount = Math.max(1, Math.round((endMin - startMin) / 30));
                      // Limitar al mismo bloque (almuerzo o cena)
                      const isLunch = i < LUNCH_SLOTS.length;
                      const maxReach = isLunch ? LUNCH_SLOTS.length - i : ALL_SLOTS.length - i;
                      const span = Math.min(slotsCount, maxReach);

                      const toneClass =
                        match.status === 'sentada'
                          ? 'bg-ember text-white'
                          : match.status === 'confirmada'
                            ? 'bg-ok/20 text-ink border border-ok/40'
                            : 'bg-warn/20 text-ink border border-warn/40';

                      cells.push(
                        <td
                          key={slot}
                          colSpan={span}
                          className="border-l border-ink/10 p-1 align-middle"
                        >
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(match.id)}
                            className={`flex min-h-[38px] w-full items-center justify-between gap-1 rounded px-2 py-1 text-left font-semibold ${toneClass}`}
                          >
                            <span className="truncate">{match.guestName}</span>
                            <span className="shrink-0 tabular-nums opacity-85">
                              {match.partySize}p
                            </span>
                          </button>
                        </td>
                      );
                      i += span;
                    } else {
                      cells.push(
                        <td
                          key={slot}
                          className={`border-l border-ink/10 p-1 ${
                            slot === '19:00' ? 'border-l-2 border-l-ink/30' : ''
                          }`}
                        />
                      );
                      i += 1;
                    }
                  }

                  return (
                    <tr key={table.id} className="hover:bg-paper/40">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 bg-white px-3 py-2 text-left font-semibold text-ink whitespace-nowrap border-r border-ink/10"
                      >
                        {table.code}{' '}
                        <span className="font-normal text-stone">
                          ({table.capacity}p · {table.area === 'salon' ? 'Salón' : 'Terr.'})
                        </span>
                      </th>
                      {cells}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 4: LISTA DE ESPERA */}
      {tab === 'espera' && (
        <section className="rounded-xl border border-ink/12 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Lista de espera de clientes</caption>
              <thead className="bg-paper-warm/70 text-xs uppercase text-stone">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Fecha / Pref.</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Nombre</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Pers.</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Notas</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Estado</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {waitlist.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-stone">
                      No hay solicitudes en la lista de espera.
                    </td>
                  </tr>
                ) : (
                  waitlist.map((w) => (
                    <tr key={w.id} className="hover:bg-paper/40">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-semibold text-ink capitalize">
                          {formatDateShortBo(w.date)}
                        </div>
                        <div className="text-xs text-stone tabular-nums">
                          {w.preferredTime ? w.preferredTime.slice(0, 5) : 'Sin preferencia'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-ink">{w.name}</div>
                        <div className="text-xs text-stone">{formatPhoneDisplay(w.phoneE164)}</div>
                      </td>
                      <td className="px-4 py-3 tabular-nums font-semibold">{w.partySize}</td>
                      <td className="px-4 py-3 text-xs text-stone max-w-xs">
                        {w.notes || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <WaitlistStatusBadge status={w.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {w.status === 'activa' && (
                            <button
                              type="button"
                              onClick={() => handleWaitlistStatus(w.id, 'contactada')}
                              className="min-h-[44px] rounded-lg border border-ink/20 bg-white px-2.5 text-xs font-semibold text-ink hover:bg-paper"
                            >
                              Contactada
                            </button>
                          )}
                          {(w.status === 'activa' || w.status === 'contactada') && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleWaitlistStatus(w.id, 'convertida')}
                                className="min-h-[44px] rounded-lg bg-ok px-2.5 text-xs font-semibold text-white hover:bg-ok/90"
                              >
                                Convertida
                              </button>
                              <button
                                type="button"
                                onClick={() => handleWaitlistStatus(w.id, 'descartada')}
                                className="min-h-[44px] rounded-lg border border-danger/30 bg-danger/10 px-2.5 text-xs font-semibold text-danger hover:bg-danger/20"
                              >
                                Descartar
                              </button>
                            </>
                          )}
                          <a
                            href={whatsappContactUrl(
                              w.phoneE164,
                              `Hola ${w.name}, te escribimos de Casa Umbral por tu solicitud en lista de espera para el ${w.date}.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Contactar por WhatsApp a ${w.name}`}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-ok/30 bg-ok/10 text-ok hover:bg-ok/20"
                          >
                            <IconWhatsApp className="h-4 w-4" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* MODAL: NUEVA RESERVA MANUAL */}
      {showCreateModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-create-res-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/60 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-ink/10 pb-3">
              <h2 id="modal-create-res-title" className="text-lg font-semibold text-ink">
                Nueva reserva manual / walk-in
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                aria-label="Cerrar modal"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-paper"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateManual} className="space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="m-name" className="block text-xs font-semibold uppercase text-stone">
                    Nombre completo *
                  </label>
                  <input
                    id="m-name"
                    type="text"
                    required
                    minLength={2}
                    value={newGuestName}
                    onChange={(e) => setNewGuestName(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m-phone" className="block text-xs font-semibold uppercase text-stone">
                    Celular *
                  </label>
                  <input
                    id="m-phone"
                    type="tel"
                    required
                    value={newGuestPhone}
                    onChange={(e) => setNewGuestPhone(e.target.value)}
                    placeholder="7XXXXXXX o +591..."
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="m-party" className="block text-xs font-semibold uppercase text-stone">
                    Personas *
                  </label>
                  <input
                    id="m-party"
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={newPartySize}
                    onChange={(e) => setNewPartySize(Number(e.target.value))}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m-service" className="block text-xs font-semibold uppercase text-stone">
                    Servicio *
                  </label>
                  <select
                    id="m-service"
                    value={newService}
                    onChange={(e) => {
                      const val = e.target.value as 'almuerzo' | 'cena';
                      setNewService(val);
                      setNewTime(val === 'almuerzo' ? '13:00' : '20:00');
                    }}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm"
                  >
                    <option value="almuerzo">Almuerzo</option>
                    <option value="cena">Cena</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="m-channel" className="block text-xs font-semibold uppercase text-stone">
                    Canal *
                  </label>
                  <select
                    id="m-channel"
                    value={newChannel}
                    onChange={(e) =>
                      setNewChannel(
                        e.target.value as 'whatsapp' | 'telefono' | 'instagram' | 'presencial'
                      )
                    }
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm"
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="telefono">Teléfono</option>
                    <option value="instagram">Instagram</option>
                    <option value="presencial">Presencial (walk-in)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="m-date" className="block text-xs font-semibold uppercase text-stone">
                    Fecha *
                  </label>
                  <input
                    id="m-date"
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m-time" className="block text-xs font-semibold uppercase text-stone">
                    Hora *
                  </label>
                  <input
                    id="m-time"
                    type="time"
                    required
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m-area" className="block text-xs font-semibold uppercase text-stone">
                    Área preferida
                  </label>
                  <select
                    id="m-area"
                    value={newAreaPref}
                    onChange={(e) => setNewAreaPref(e.target.value as 'salon' | 'terraza' | '')}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm"
                  >
                    <option value="">Sin preferencia</option>
                    <option value="salon">Salón principal</option>
                    <option value="terraza">Terraza</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="m-table" className="block text-xs font-semibold uppercase text-stone">
                    Mesa específica (opcional)
                  </label>
                  <select
                    id="m-table"
                    value={newTableId}
                    onChange={(e) => setNewTableId(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm"
                  >
                    <option value="">Asignación automática</option>
                    {activeTables.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.code} · {AREA_LABELS[t.area]} ({t.capacity}p)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="m-email" className="block text-xs font-semibold uppercase text-stone">
                    Correo (opcional)
                  </label>
                  <input
                    id="m-email"
                    type="email"
                    value={newGuestEmail}
                    onChange={(e) => setNewGuestEmail(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="m-notes" className="block text-xs font-semibold uppercase text-stone">
                  Observaciones
                </label>
                <textarea
                  id="m-notes"
                  rows={2}
                  maxLength={300}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-ink/20 p-2.5 text-sm"
                />
              </div>

              <label className="flex min-h-[44px] items-center gap-2.5 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={newSeatNow}
                  onChange={(e) => setNewSeatNow(e.target.checked)}
                  className="h-5 w-5 accent-ember"
                />
                <span>Sentar inmediatamente al crear (si hay mesa asignada)</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="min-h-[44px] rounded-lg border border-ink/20 px-4 text-sm font-semibold text-ink hover:bg-paper"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="min-h-[44px] rounded-lg bg-ember px-5 text-sm font-semibold text-white hover:bg-ember/90 disabled:opacity-60"
                >
                  {isPending ? 'Guardando...' : 'Crear reserva'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRMACIÓN DE TRANSICIÓN DE ESTADO */}
      {pendingTransition && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-transition-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/60 p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl space-y-4">
            <h2 id="modal-transition-title" className="text-lg font-semibold text-ink">
              Confirmar cambio de estado
            </h2>
            <p className="text-sm text-stone">
              ¿Cambiar la reserva{' '}
              <strong className="text-ink">{pendingTransition.reservation.code}</strong> de{' '}
              <strong className="text-ink">{pendingTransition.reservation.guestName}</strong> a{' '}
              <strong className="text-ember">
                {RESERVATION_STATUS_LABELS[pendingTransition.newStatus]}
              </strong>
              ?
            </p>

            {(pendingTransition.newStatus === 'confirmada' ||
              pendingTransition.newStatus === 'sentada') &&
              !pendingTransition.reservation.assignedTable && (
                <div>
                  <label htmlFor="t-table" className="block text-xs font-semibold uppercase text-stone">
                    Asignar mesa
                  </label>
                  <select
                    id="t-table"
                    value={transitionTableId}
                    onChange={(e) => setTransitionTableId(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 bg-white px-3 text-sm"
                  >
                    <option value="">Sin mesa por ahora</option>
                    {activeTables
                      .filter((t) => t.capacity >= pendingTransition.reservation.partySize)
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.code} · {AREA_LABELS[t.area]} ({t.capacity}p)
                        </option>
                      ))}
                  </select>
                </div>
              )}

            <div>
              <label htmlFor="t-notes" className="block text-xs font-semibold uppercase text-stone">
                Nota de auditoría (opcional)
              </label>
              <input
                id="t-notes"
                type="text"
                maxLength={300}
                value={transitionNotes}
                onChange={(e) => setTransitionNotes(e.target.value)}
                placeholder="Ej. Llegó 10 min antes"
                className="mt-1 min-h-[44px] w-full rounded-lg border border-ink/20 px-3 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingTransition(null)}
                className="min-h-[44px] rounded-lg border border-ink/20 px-4 text-sm font-semibold text-ink hover:bg-paper"
              >
                Volver
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmTransition}
                className="min-h-[44px] rounded-lg bg-ember px-4 text-sm font-semibold text-white hover:bg-ember/90 disabled:opacity-60"
              >
                {isPending ? 'Aplicando...' : 'Confirmar cambio'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DETALLE E HISTORIAL */}
      {detailModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/60 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between border-b border-ink/10 pb-3">
              <div>
                <p className="font-mono text-xs font-semibold text-stone">{detailModal.code}</p>
                <h2 id="modal-detail-title" className="text-lg font-semibold text-ink">
                  {detailModal.guestName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                aria-label="Cerrar detalle"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-paper"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-xs text-stone">Estado</span>
                <div className="mt-1">
                  <ReservationStatusBadge status={detailModal.status} />
                </div>
              </div>
              <div>
                <span className="text-xs text-stone">Fecha y hora</span>
                <p className="mt-1 font-semibold tabular-nums">
                  {formatDateShortBo(detailModal.startsAt)} · {getLaPazTimeHHMM(detailModal.startsAt)}
                </p>
              </div>
              <div>
                <span className="text-xs text-stone">Personas / Servicio</span>
                <p className="mt-1 font-semibold">
                  <IconUsers className="mr-1 inline h-4 w-4 text-stone" />
                  {detailModal.partySize} · {SERVICE_LABELS[detailModal.service]}
                </p>
              </div>
              <div>
                <span className="text-xs text-stone">Mesa(s) asignada(s)</span>
                <p className="mt-1 font-semibold">
                  {detailModal.assignedTables.length > 0
                    ? `${detailModal.assignedTables.map((t) => t.code).join(' + ')} (${AREA_LABELS[detailModal.assignedTables[0].area]})`
                    : 'Sin asignar'}
                </p>
              </div>
              <div>
                <span className="text-xs text-stone">Celular</span>
                <p className="mt-1 font-semibold">{formatPhoneDisplay(detailModal.guestPhone)}</p>
              </div>
              <div>
                <span className="text-xs text-stone">Canal</span>
                <p className="mt-1 font-semibold">
                  {CHANNEL_LABELS[detailModal.channel as ReservationChannel] ?? detailModal.channel}
                </p>
              </div>
            </div>

            {detailModal.notes && (
              <div className="rounded-lg bg-paper p-3 text-sm">
                <span className="text-xs font-semibold uppercase text-stone">Observaciones</span>
                <p className="mt-1 text-ink">{detailModal.notes}</p>
              </div>
            )}

            {isGeneralAdmin &&
              ['pendiente', 'confirmada', 'sentada'].includes(detailModal.status) && (
                <div className="rounded-lg border border-ink/12 bg-paper/50 p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-stone">
                      Unir / asignar mesas (solo Admin. general)
                    </span>
                    <span className="text-xs tabular-nums text-stone">
                      Cap. seleccionada:{' '}
                      <strong className="text-ink">
                        {activeTables
                          .filter((t) => joinTableIds.includes(t.id))
                          .reduce((acc, t) => acc + t.capacity, 0)}{' '}
                        / {detailModal.partySize} pers.
                      </strong>
                    </span>
                  </div>
                  <div className="grid max-h-36 grid-cols-4 gap-1.5 overflow-y-auto p-0.5 sm:grid-cols-6">
                    {activeTables.map((t) => {
                      const checked = joinTableIds.includes(t.id);
                      return (
                        <label
                          key={t.id}
                          className={`flex min-h-[38px] cursor-pointer items-center justify-center rounded border px-1.5 text-xs font-semibold tabular-nums transition-colors ${
                            checked
                              ? 'border-ember bg-ember text-white'
                              : 'border-ink/15 bg-white text-ink hover:border-ember/50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setJoinTableIds((prev) =>
                                e.target.checked
                                  ? [...prev, t.id]
                                  : prev.filter((id) => id !== t.id)
                              );
                            }}
                            className="sr-only"
                          />
                          <span>
                            {t.code} ({t.capacity})
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={isPending || joinTableIds.length === 0}
                    onClick={handleSaveJoinedTables}
                    className="min-h-[44px] w-full rounded-lg bg-night px-3 text-xs font-semibold text-paper hover:bg-night/90 disabled:opacity-50"
                  >
                    Guardar asignación / unión de mesas
                  </button>
                </div>
              )}

            <div className="flex flex-wrap gap-2">
              {ALLOWED_TRANSITIONS[detailModal.status].map((nextStatus) => (
                <button
                  key={nextStatus}
                  type="button"
                  onClick={() => openTransitionConfirm(detailModal, nextStatus)}
                  className="min-h-[44px] rounded-lg bg-ember px-3.5 text-xs font-semibold text-white hover:bg-ember/90"
                >
                  Pasar a {RESERVATION_STATUS_LABELS[nextStatus]}
                </button>
              ))}
              <a
                href={whatsappContactUrl(
                  detailModal.guestPhone,
                  `Hola ${detailModal.guestName}, te contactamos de Casa Umbral por tu reserva ${detailModal.code}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-ok/30 bg-ok/10 px-3.5 text-xs font-semibold text-ok hover:bg-ok/20"
              >
                <IconWhatsApp className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            </div>

            <div className="border-t border-ink/10 pt-3">
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase text-stone">
                <IconCalendar className="h-4 w-4" />
                <span>Historial de cambios</span>
              </h3>
              <ul className="space-y-1.5 text-xs">
                {detailModal.events.map((ev) => (
                  <li key={ev.id} className="rounded border border-ink/10 bg-paper/50 px-3 py-2">
                    <div className="flex justify-between font-semibold text-ink">
                      <span>
                        {ev.oldStatus ? `${ev.oldStatus} → ${ev.newStatus}` : `Creación (${ev.newStatus})`}
                      </span>
                      <span className="tabular-nums text-stone">{formatDateTimeBo(ev.createdAt)}</span>
                    </div>
                    {ev.notes && <p className="mt-0.5 text-stone">{ev.notes}</p>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
