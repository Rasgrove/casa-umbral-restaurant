'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import {
  cancelReservation,
  changeReservation,
  getAvailableSlots,
  lookupReservation,
  type AvailableSlot,
  type PublicReservationDetails,
} from '@/actions/public-reservations';
import { siteConfig } from '@/site.config';
import {
  AREA_LABELS,
  RESERVATION_STATUS_LABELS,
  SERVICE_LABELS,
} from '@/lib/admin-constants';
import { BIZ_TZ } from '@/lib/time';
import { whatsappContactUrl } from '@/lib/whatsapp';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface ManageReservationFormProps {
  initialCode?: string;
}

function getTodayLaPazISO(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: BIZ_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function getDateLaPazISO(iso: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: BIZ_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso));
}

function renderStatusBadge(status: PublicReservationDetails['status']) {
  const label = RESERVATION_STATUS_LABELS[status];
  switch (status) {
    case 'confirmada':
      return <Badge variant="ok">{label}</Badge>;
    case 'pendiente':
      return <Badge variant="warn">{label}</Badge>;
    case 'sentada':
      return <Badge variant="ok">{label}</Badge>;
    case 'finalizada':
      return <Badge variant="neutral">{label}</Badge>;
    case 'cancelada':
    case 'no_presentado':
      return <Badge variant="danger">{label}</Badge>;
  }
}

export function ManageReservationForm({
  initialCode = '',
}: ManageReservationFormProps) {
  const [code, setCode] = useState(initialCode.toUpperCase());
  const [phone, setPhone] = useState('');
  const [details, setDetails] = useState<PublicReservationDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  // Estado de modificación
  const [editOpen, setEditOpen] = useState(false);
  const [editDate, setEditDate] = useState('');
  const [editService, setEditService] = useState<'almuerzo' | 'cena'>('cena');
  const [editPartySize, setEditPartySize] = useState(2);
  const [editArea, setEditArea] = useState<'' | 'salon' | 'terraza'>('');
  const [editSlots, setEditSlots] = useState<AvailableSlot[]>([]);
  const [selectedNewSlot, setSelectedNewSlot] = useState<AvailableSlot | null>(null);
  const [isLoadingSlots, startSlotsTransition] = useTransition();
  const [isUpdating, startUpdateTransition] = useTransition();

  const [isSearching, startSearchTransition] = useTransition();
  const [isCancelling, startCancelTransition] = useTransition();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setActionMessage(null);
    setCancelConfirmOpen(false);
    setEditOpen(false);

    startSearchTransition(async () => {
      const res = await lookupReservation(code, phone);
      if (!res.success || !res.data) {
        setDetails(null);
        setError(
          res.error ?? 'No se encontró una reserva con los datos ingresados.'
        );
        return;
      }
      setDetails(res.data);
    });
  }

  function openEditMode() {
    if (!details) return;
    const d = getDateLaPazISO(details.startsAt);
    setEditDate(d);
    setEditService(details.service);
    setEditPartySize(details.partySize);
    setEditArea(details.areaPreference ?? '');
    setEditSlots([]);
    setSelectedNewSlot(null);
    setCancelConfirmOpen(false);
    setEditOpen(true);

    startSlotsTransition(async () => {
      const res = await getAvailableSlots(
        d,
        details.partySize,
        details.service,
        details.areaPreference ?? null
      );
      if (res.success && res.data) {
        setEditSlots(res.data);
      }
    });
  }

  function handleSearchNewSlots() {
    setError(null);
    setSelectedNewSlot(null);
    startSlotsTransition(async () => {
      const res = await getAvailableSlots(
        editDate,
        editPartySize,
        editService,
        editArea || null
      );
      if (!res.success || !res.data) {
        setEditSlots([]);
        setError(res.error ?? 'No se pudieron consultar nuevos horarios.');
        return;
      }
      setEditSlots(res.data);
    });
  }

  function handleConfirmChange() {
    if (!details || !selectedNewSlot) return;
    setError(null);

    startUpdateTransition(async () => {
      const res = await changeReservation({
        code: details.code,
        phone,
        date: editDate,
        partySize: editPartySize,
        service: editService,
        slotTime: selectedNewSlot.slotTime,
        areaPreference: editArea || null,
      });

      if (!res.success) {
        setError(res.error ?? 'No se pudo modificar la reserva.');
        return;
      }

      const refreshed = await lookupReservation(details.code, phone);
      if (refreshed.success && refreshed.data) {
        setDetails(refreshed.data);
      }
      setEditOpen(false);
      setActionMessage(`Tu reserva ${details.code} fue actualizada correctamente.`);
    });
  }

  function handleCancel() {
    if (!details) return;
    setError(null);

    startCancelTransition(async () => {
      const res = await cancelReservation(details.code, phone);
      if (!res.success) {
        setError(res.error ?? 'No se pudo cancelar la reserva.');
        return;
      }
      setCancelConfirmOpen(false);
      setEditOpen(false);
      setActionMessage(`Tu reserva ${details.code} fue cancelada correctamente.`);
      setDetails({
        ...details,
        status: 'cancelada',
        canCancel: false,
      });
    });
  }

  const whatsappDigits = siteConfig.contact.whatsappNumber.replace(/[^0-9]/g, '');
  const whatsappTarget = whatsappDigits.length >= 8 ? whatsappDigits : '59100000000';
  const whatsappChangeHref = details
    ? whatsappContactUrl(
        whatsappTarget,
        `Hola Casa Umbral, necesito gestionar mi reserva ${details.code} (${details.dateLabel} a las ${details.timeLabel}).`
      )
    : '#';

  const isActiveReservation =
    details?.status === 'pendiente' || details?.status === 'confirmada';

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSearch}
        className="rounded-2xl border border-ink/15 bg-white p-6 sm:p-8 space-y-5"
        noValidate
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Código de reserva"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="CU-7H3K9P"
            hint="Formato: CU- seguido de 6 caracteres"
            className="uppercase tabular-nums"
          />

          <Input
            label="Celular registrado"
            type="tel"
            inputMode="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="71234567"
            hint="El mismo celular con el que realizaste la reserva"
          />
        </div>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 body-6 text-danger"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="7.5" />
              <path d="M10 6.5v4.2M10 13.3v.3" strokeLinecap="round" />
            </svg>
            <span>{error}</span>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={isSearching}
            loadingText="Buscando..."
          >
            Buscar reserva
          </Button>

          <Link
            href="/#reservas"
            className="inline-flex min-h-[44px] items-center body-5 text-ember hover:underline"
          >
            Crear una nueva reserva
          </Link>
        </div>
      </form>

      {details ? (
        <section
          aria-live="polite"
          className="rounded-2xl border border-ink/15 bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col gap-3 border-b border-ink/12 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="caption-4 uppercase tracking-[0.16em] text-stone">
                Reserva {details.code}
              </p>
              <h2 className="heading-4 text-ink mt-1">{details.guestName}</h2>
            </div>
            {renderStatusBadge(details.status)}
          </div>

          {actionMessage ? (
            <div
              role="status"
              className="rounded-xl border border-ok/30 bg-ok/10 px-4 py-3 body-6 text-ok"
            >
              {actionMessage}
            </div>
          ) : null}

          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
                Fecha
              </dt>
              <dd className="mt-1 body-1 capitalize text-ink">
                {details.dateLabel}
              </dd>
            </div>
            <div>
              <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
                Hora y servicio
              </dt>
              <dd className="mt-1 body-1 tabular-nums text-ink">
                {details.timeLabel} · {SERVICE_LABELS[details.service]}
              </dd>
            </div>
            <div>
              <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
                Comensales
              </dt>
              <dd className="mt-1 body-1 tabular-nums text-ink">
                {details.partySize}{' '}
                {details.partySize === 1 ? 'persona' : 'personas'}
              </dd>
            </div>
            <div>
              <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
                Ambiente
              </dt>
              <dd className="mt-1 body-1 text-ink">
                {details.assignedTableArea
                  ? AREA_LABELS[details.assignedTableArea]
                  : details.areaPreference
                    ? `${AREA_LABELS[details.areaPreference]} (preferencia)`
                    : 'Por asignar'}
              </dd>
            </div>
            {details.notes ? (
              <div className="sm:col-span-2">
                <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
                  Observaciones
                </dt>
                <dd className="mt-1 body-6 text-ink">{details.notes}</dd>
              </div>
            ) : null}
          </dl>

          {isActiveReservation ? (
            details.canCancel ? (
              <div className="space-y-4 border-t border-ink/12 pt-5">
                {!cancelConfirmOpen && !editOpen ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={openEditMode}
                    >
                      Cambiar fecha u horario
                    </Button>
                    <Button
                      variant="danger"
                      size="md"
                      onClick={() => setCancelConfirmOpen(true)}
                    >
                      Cancelar reserva
                    </Button>
                    <a
                      href={whatsappChangeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-ink/20 px-4 py-2 button-sm text-ink transition-colors duration-200 hover:bg-paper-warm"
                    >
                      Escribir por WhatsApp
                    </a>
                  </div>
                ) : null}

                {editOpen ? (
                  <div className="rounded-xl border border-ink/15 bg-paper/60 p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="title-2 text-ink">Modificar reserva</h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditOpen(false)}
                      >
                        Cerrar
                      </Button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-4">
                      <div>
                        <label htmlFor="edit-date" className="block body-5 text-ink">
                          Nueva fecha
                        </label>
                        <input
                          id="edit-date"
                          type="date"
                          min={getTodayLaPazISO()}
                          value={editDate}
                          onChange={(e) => {
                            setEditDate(e.target.value);
                            setSelectedNewSlot(null);
                            setEditSlots([]);
                          }}
                          className="mt-1 w-full min-h-[44px] rounded-lg border border-ink/20 bg-white px-3 body-6 tabular-nums"
                        />
                      </div>
                      <div>
                        <label htmlFor="edit-service" className="block body-5 text-ink">
                          Servicio
                        </label>
                        <select
                          id="edit-service"
                          value={editService}
                          onChange={(e) => {
                            setEditService(e.target.value as 'almuerzo' | 'cena');
                            setSelectedNewSlot(null);
                            setEditSlots([]);
                          }}
                          className="mt-1 w-full min-h-[44px] rounded-lg border border-ink/20 bg-white px-3 body-6"
                        >
                          <option value="almuerzo">Almuerzo</option>
                          <option value="cena">Cena</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="edit-party" className="block body-5 text-ink">
                          Personas
                        </label>
                        <select
                          id="edit-party"
                          value={editPartySize}
                          onChange={(e) => {
                            setEditPartySize(Number(e.target.value));
                            setSelectedNewSlot(null);
                            setEditSlots([]);
                          }}
                          className="mt-1 w-full min-h-[44px] rounded-lg border border-ink/20 bg-white px-3 body-6 tabular-nums"
                        >
                          {Array.from({ length: 12 }, (_, idx) => idx + 1).map((n) => (
                            <option key={n} value={n}>
                              {n} {n === 1 ? 'persona' : 'personas'}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="edit-area" className="block body-5 text-ink">
                          Ambiente
                        </label>
                        <select
                          id="edit-area"
                          value={editArea}
                          onChange={(e) => {
                            setEditArea(e.target.value as '' | 'salon' | 'terraza');
                            setSelectedNewSlot(null);
                            setEditSlots([]);
                          }}
                          className="mt-1 w-full min-h-[44px] rounded-lg border border-ink/20 bg-white px-3 body-6"
                        >
                          <option value="">Sin preferencia</option>
                          <option value="salon">Salón principal</option>
                          <option value="terraza">Terraza</option>
                        </select>
                      </div>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      loading={isLoadingSlots}
                      loadingText="Consultando..."
                      onClick={handleSearchNewSlots}
                    >
                      Buscar horarios disponibles
                    </Button>

                    {editSlots.length > 0 ? (
                      <div className="space-y-3">
                        <p className="caption-1 text-stone">
                          Elige el nuevo horario:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {editSlots.map((slot) => {
                            const active =
                              selectedNewSlot?.slotTime === slot.slotTime;
                            return (
                              <button
                                key={`${slot.slotTime}-${slot.tableId}`}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setSelectedNewSlot(slot)}
                                className={`min-h-[44px] rounded-lg border px-4 py-2 tabular-nums button-sm cursor-pointer ${
                                  active
                                    ? 'border-ember bg-ember text-white'
                                    : 'border-ink/20 bg-white text-ink hover:border-ember'
                                }`}
                              >
                                {slot.timeLabel}
                              </button>
                            );
                          })}
                        </div>
                        <div className="pt-2">
                          <Button
                            variant="primary"
                            size="md"
                            disabled={!selectedNewSlot}
                            loading={isUpdating}
                            loadingText="Guardando cambio..."
                            onClick={handleConfirmChange}
                          >
                            Confirmar cambio de reserva
                          </Button>
                        </div>
                      </div>
                    ) : !isLoadingSlots ? (
                      <p className="caption-2 text-stone">
                        No encontramos disponibilidad para esa combinación. Prueba otra fecha o servicio.
                      </p>
                    ) : null}
                  </div>
                ) : null}

                {cancelConfirmOpen ? (
                  <div className="rounded-xl border border-danger/30 bg-danger/10 p-4 space-y-3">
                    <p className="body-5 text-ink">
                      ¿Confirmas la cancelación de la reserva {details.code}? Esta acción libera tu mesa.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button
                        variant="danger"
                        size="sm"
                        loading={isCancelling}
                        loadingText="Cancelando..."
                        onClick={handleCancel}
                      >
                        Sí, cancelar reserva
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={isCancelling}
                        onClick={() => setCancelConfirmOpen(false)}
                      >
                        Mantener reserva
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="border-t border-ink/12 pt-5 space-y-4">
                <div className="rounded-xl border border-warn/35 bg-warn/10 p-4 body-6 text-ink">
                  Faltan menos de {Math.round(details.changeCutoffMinutes / 60)} horas para tu reserva. Para cambios o cancelaciones de último momento, comunícate directamente por WhatsApp.
                </div>
                <a
                  href={whatsappChangeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-ok px-5 py-2.5 button-md text-white transition-colors duration-200 hover:bg-ok/90"
                >
                  <span>Contactar por WhatsApp</span>
                </a>
              </div>
            )
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
