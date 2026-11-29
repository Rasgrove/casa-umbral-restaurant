'use client';

import { useMemo, useState, useTransition } from 'react';
import {
  createReservation,
  getAlternativeSlots,
  getAvailableSlots,
  joinWaitlist,
  type AlternativeDaySlots,
  type AvailableSlot,
  type CreatedReservationResult,
} from '@/actions/public-reservations';
import { siteConfig } from '@/site.config';
import { AREA_LABELS, SERVICE_LABELS, formatDateLongBo } from '@/lib/admin-constants';
import { BIZ_TZ, isMondayClosed, laPazToUtc, weekdayLaPaz } from '@/lib/time';
import { reservationSchema } from '@/lib/validators/schemas';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SlotButton } from './SlotButton';
import { ConfirmationCard } from './ConfirmationCard';

function getTodayLaPazISO(): string {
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

function getNextOpenDateISO(fromISO: string): string {
  let candidate = fromISO;
  for (let i = 0; i < 7; i++) {
    const utcDate = laPazToUtc(candidate, '12:00');
    if (!isMondayClosed(weekdayLaPaz(utcDate))) {
      return candidate;
    }
    candidate = addDaysISO(candidate, 1);
  }
  return fromISO;
}

const STEPS = [
  { id: 1, label: 'Fecha y personas' },
  { id: 2, label: 'Horario' },
  { id: 3, label: 'Tus datos' },
  { id: 4, label: 'Confirmación' },
] as const;

export function ReservationWizard() {
  const todayISO = useMemo(() => getTodayLaPazISO(), []);
  const maxDateISO = useMemo(
    () => addDaysISO(todayISO, siteConfig.reservation.maxAdvanceDays),
    [todayISO]
  );
  const initialDate = useMemo(() => getNextOpenDateISO(todayISO), [todayISO]);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Paso 1
  const [date, setDate] = useState<string>(initialDate);
  const [partySize, setPartySize] = useState<number>(2);
  const [service, setService] = useState<'almuerzo' | 'cena'>('cena');

  // Paso 2
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [alternatives, setAlternatives] = useState<AlternativeDaySlots[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
  const [isLoadingSlots, startSlotsTransition] = useTransition();

  // Paso 3
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [areaPreference, setAreaPreference] = useState<'' | 'salon' | 'terraza'>('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Paso 4 y resultado
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() =>
    crypto.randomUUID()
  );
  const [isSubmitting, startSubmitTransition] = useTransition();
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [confirmedResult, setConfirmedResult] =
    useState<CreatedReservationResult | null>(null);

  // Lista de espera cuando no hay disponibilidad
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [waitlistName, setWaitlistName] = useState('');
  const [waitlistPhone, setWaitlistPhone] = useState('');
  const [waitlistTime, setWaitlistTime] = useState('');
  const [waitlistNotes, setWaitlistNotes] = useState('');
  const [waitlistSuccess, setWaitlistSuccess] = useState(false);
  const [waitlistError, setWaitlistError] = useState<string | null>(null);
  const [isJoiningWaitlist, startWaitlistTransition] = useTransition();

  const isSelectedMonday = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    return isMondayClosed(weekdayLaPaz(laPazToUtc(date, '12:00')));
  }, [date]);

  const dateLabel = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
    return formatDateLongBo(date);
  }, [date]);

  function fetchSlotsFor(
    targetDate: string,
    targetParty: number,
    targetService: 'almuerzo' | 'cena',
    targetArea: '' | 'salon' | 'terraza' = areaPreference
  ) {
    setGlobalError(null);
    setSelectedSlot(null);
    setWaitlistSuccess(false);
    setWaitlistError(null);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
      setGlobalError('Selecciona una fecha válida.');
      return;
    }

    if (targetDate < todayISO || targetDate > maxDateISO) {
      setGlobalError(
        `Solo aceptamos reservas entre hoy y los próximos ${siteConfig.reservation.maxAdvanceDays} días.`
      );
      return;
    }

    if (isMondayClosed(weekdayLaPaz(laPazToUtc(targetDate, '12:00')))) {
      setGlobalError(
        'Los lunes el restaurante permanece cerrado. Por favor elige de martes a domingo.'
      );
      return;
    }

    const normalizedArea = targetArea || null;
    setStep(2);
    setAlternatives([]);
    startSlotsTransition(async () => {
      const res = await getAvailableSlots(
        targetDate,
        targetParty,
        targetService,
        normalizedArea
      );
      if (!res.success || !res.data) {
        setSlots([]);
        setGlobalError(
          res.error ?? 'No pudimos consultar los horarios disponibles.'
        );
        return;
      }
      setSlots(res.data);
      if (res.data.length === 0) {
        setWaitlistOpen(true);
        const altRes = await getAlternativeSlots(
          targetDate,
          targetParty,
          targetService,
          normalizedArea
        );
        if (altRes.success && altRes.data) {
          setAlternatives(altRes.data);
        }
      } else {
        setWaitlistOpen(false);
      }
    });
  }

  function handleStep1Submit(e: React.FormEvent) {
    e.preventDefault();
    fetchSlotsFor(date, partySize, service, areaPreference);
  }

  function handleAreaFilterChange(nextArea: '' | 'salon' | 'terraza') {
    setAreaPreference(nextArea);
    fetchSlotsFor(date, partySize, service, nextArea);
  }

  function handleSwitchServiceAlternative() {
    const nextService = service === 'almuerzo' ? 'cena' : 'almuerzo';
    setService(nextService);
    fetchSlotsFor(date, partySize, nextService, areaPreference);
  }

  function handleNextDayAlternative() {
    const nextDate = getNextOpenDateISO(addDaysISO(date, 1));
    if (nextDate <= maxDateISO) {
      setDate(nextDate);
      fetchSlotsFor(nextDate, partySize, service, areaPreference);
    }
  }

  function handleStep3Submit(e: React.FormEvent) {
    e.preventDefault();
    setGlobalError(null);

    if (!selectedSlot) {
      setGlobalError('Selecciona un horario antes de continuar.');
      setStep(2);
      return;
    }

    const parsed = reservationSchema.safeParse({
      date,
      partySize,
      service,
      slotTime: selectedSlot.slotTime,
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      guestEmail: guestEmail.trim(),
      areaPreference,
      notes: notes.trim(),
      honeypot,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setStep(4);
  }

  function handleConfirmReservation() {
    if (!selectedSlot) return;
    setGlobalError(null);

    startSubmitTransition(async () => {
      const res = await createReservation({
        date,
        partySize,
        service,
        slotTime: selectedSlot.slotTime,
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        guestEmail: guestEmail.trim(),
        areaPreference,
        notes: notes.trim(),
        honeypot,
        idempotencyKey,
      });

      if (!res.success || !res.data) {
        setGlobalError(
          res.error ?? 'No se pudo completar la reserva. Intenta nuevamente.'
        );
        return;
      }

      setConfirmedResult(res.data);
    });
  }

  function handleWaitlistSubmit(e: React.FormEvent) {
    e.preventDefault();
    setWaitlistError(null);

    startWaitlistTransition(async () => {
      const res = await joinWaitlist({
        name: waitlistName.trim(),
        phone: waitlistPhone.trim(),
        partySize,
        date,
        preferredTime:
          waitlistTime.trim() || (service === 'almuerzo' ? '13:00' : '20:00'),
        notes: waitlistNotes.trim() || undefined,
        honeypot,
      });

      if (!res.success) {
        setWaitlistError(
          res.error ?? 'No pudimos registrarte en la lista de espera.'
        );
        return;
      }

      setWaitlistSuccess(true);
    });
  }

  function handleReset() {
    setConfirmedResult(null);
    setSelectedSlot(null);
    setSlots([]);
    setGuestName('');
    setGuestPhone('');
    setGuestEmail('');
    setAreaPreference('');
    setNotes('');
    setFieldErrors({});
    setGlobalError(null);
    setWaitlistOpen(false);
    setWaitlistSuccess(false);
    setWaitlistError(null);
    setIdempotencyKey(crypto.randomUUID());
    setStep(1);
  }

  if (confirmedResult && selectedSlot) {
    return (
      <ConfirmationCard
        result={confirmedResult}
        dateLabel={dateLabel}
        timeLabel={selectedSlot.timeLabel}
        partySize={partySize}
        service={service}
        guestName={guestName.trim()}
        onReset={handleReset}
      />
    );
  }

  return (
    <div className="rounded-2xl border border-ink/15 bg-paper p-5 sm:p-8 text-ink">
      {/* Indicador de pasos */}
      <nav aria-label="Pasos de reserva" className="mb-8 border-b border-ink/12 pb-5">
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STEPS.map((s) => {
            const active = step === s.id;
            const completed = step > s.id;
            return (
              <li
                key={s.id}
                aria-current={active ? 'step' : undefined}
                className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 ${active
                    ? 'border-ember bg-white text-ink'
                    : completed
                      ? 'border-ok/30 bg-ok/10 text-ok'
                      : 'border-ink/10 bg-paper-warm/50 text-stone'
                  }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full caption-3 tabular-nums ${active
                      ? 'bg-ember text-white'
                      : completed
                        ? 'bg-ok text-white'
                        : 'bg-ink/10 text-stone'
                    }`}
                >
                  {s.id}
                </span>
                <span className="caption-1 truncate">{s.label}</span>
              </li>
            );
          })}
        </ol>
      </nav>

      {globalError ? (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-danger/35 bg-danger/10 px-4 py-3 text-danger body-6"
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
          <span>{globalError}</span>
        </div>
      ) : null}

      {/* PASO 1: Fecha, personas, servicio */}
      {step === 1 ? (
        <form onSubmit={handleStep1Submit} className="space-y-8" noValidate>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="reserva-fecha" className="block body-4 text-ink">
                Fecha de visita
              </label>
              <input
                id="reserva-fecha"
                type="date"
                value={date}
                min={todayISO}
                max={maxDateISO}
                onChange={(e) => {
                  setDate(e.target.value);
                  setGlobalError(null);
                }}
                aria-describedby="reserva-fecha-ayuda"
                className="w-full min-h-[44px] rounded-lg border border-ink/20 bg-white px-4 py-2.5 body-3 tabular-nums text-ink focus-visible:outline-2 focus-visible:outline-ember"
                required
              />
              <p id="reserva-fecha-ayuda" className="caption-2 text-stone">
                Atendemos de martes a domingo. Los lunes permanecemos cerrados.
              </p>
              {isSelectedMonday ? (
                <p role="alert" className="caption-2 text-danger">
                  El día elegido es lunes (cerrado). Selecciona otra fecha.
                </p>
              ) : null}
            </div>

            <fieldset className="space-y-2">
              <legend className="body-4 text-ink">Servicio</legend>
              <div className="grid grid-cols-2 gap-3 pt-0.5">
                {(['almuerzo', 'cena'] as const).map((kind) => {
                  const checked = service === kind;
                  const hours =
                    kind === 'almuerzo'
                      ? `${siteConfig.hours.lunch.opens} – ${siteConfig.hours.lunch.closes}`
                      : `${siteConfig.hours.dinner.opens} – ${siteConfig.hours.dinner.closes}`;

                  return (
                    <label
                      key={kind}
                      className={`flex min-h-[60px] cursor-pointer flex-col justify-center rounded-xl border px-4 py-2.5 transition-colors duration-200 ${checked
                          ? 'border-ember bg-white ring-1 ring-ember'
                          : 'border-ink/15 bg-white/70 hover:border-ink/35'
                        }`}
                    >
                      <input
                        type="radio"
                        name="service"
                        value={kind}
                        checked={checked}
                        onChange={() => setService(kind)}
                        className="sr-only"
                      />
                      <span className="body-1 text-ink">
                        {SERVICE_LABELS[kind]}
                      </span>
                      <span className="caption-2 tabular-nums text-stone">
                        {hours}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <fieldset className="space-y-3">
            <legend className="body-4 text-ink">
              Cantidad de personas (máximo {siteConfig.reservation.maxPartyOnline} en línea)
            </legend>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
              {Array.from(
                { length: siteConfig.reservation.maxPartyOnline },
                (_, idx) => idx + 1
              ).map((count) => {
                const selected = partySize === count;
                return (
                  <button
                    key={count}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setPartySize(count)}
                    className={`min-h-[44px] rounded-lg border tabular-nums button-sm transition-colors duration-200 cursor-pointer ${selected
                        ? 'border-ember bg-ember text-white'
                        : 'border-ink/15 bg-white text-ink hover:border-ember/50'
                      }`}
                  >
                    {count}
                  </button>
                );
              })}
            </div>
            {partySize > siteConfig.reservation.manualConfirmOver ? (
              <p className="caption-2 text-warn">
                Grupos de más de {siteConfig.reservation.manualConfirmOver} personas quedan sujetos a confirmación manual del restaurante.
              </p>
            ) : null}
          </fieldset>

          <fieldset className="space-y-2.5">
            <legend className="body-4 text-ink">
              Preferencia de ambiente (opcional)
            </legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { value: '' as const, label: 'Sin preferencia' },
                { value: 'salon' as const, label: AREA_LABELS.salon },
                { value: 'terraza' as const, label: AREA_LABELS.terraza },
              ].map((option) => {
                const checked = areaPreference === option.value;
                return (
                  <label
                    key={option.label}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border px-4 py-2.5 button-sm transition-colors duration-200 ${checked
                        ? 'border-ember bg-white text-ink ring-1 ring-ember'
                        : 'border-ink/15 bg-paper-warm/70 text-stone hover:border-ink/35 hover:text-ink'
                      }`}
                  >
                    <input
                      type="radio"
                      name="step1AreaPreference"
                      value={option.value}
                      checked={checked}
                      onChange={() => setAreaPreference(option.value)}
                      className="sr-only"
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-col gap-3 border-t border-ink/12 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="caption-2 text-stone">
              Anticipación mínima: 2 horas antes del horario elegido.
            </p>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSelectedMonday}
            >
              Ver horarios disponibles
            </Button>
          </div>
        </form>
      ) : null}

      {/* PASO 2: Horarios disponibles */}
      {step === 2 ? (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="heading-5 text-ink">Elige tu horario</h3>
              <p className="body-6 capitalize text-stone">
                {dateLabel} · {SERVICE_LABELS[service]} ·{' '}
                <span className="tabular-nums">
                  {partySize} {partySize === 1 ? 'persona' : 'personas'}
                </span>
              </p>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStep(1)}
            >
              Cambiar fecha o personas
            </Button>
          </div>

          <div
            role="group"
            aria-label="Filtrar disponibilidad por ambiente"
            className="flex flex-wrap items-center gap-2"
          >
            {[
              { value: '' as const, label: 'Cualquier ambiente' },
              { value: 'salon' as const, label: AREA_LABELS.salon },
              { value: 'terraza' as const, label: AREA_LABELS.terraza },
            ].map((option) => {
              const selected = areaPreference === option.value;
              return (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={selected}
                  disabled={isLoadingSlots}
                  onClick={() => handleAreaFilterChange(option.value)}
                  className={`min-h-[44px] rounded-full border px-4 py-2 button-sm transition-colors duration-200 cursor-pointer ${selected
                      ? 'border-ember bg-ember text-white'
                      : 'border-ink/15 bg-white text-ink hover:border-ember/50'
                    }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {isLoadingSlots ? (
            <div
              aria-busy="true"
              aria-label="Buscando horarios disponibles"
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
            >
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="h-[68px] rounded-xl border border-ink/10 bg-paper-warm animate-pulse"
                />
              ))}
            </div>
          ) : slots.length > 0 ? (
            <>
              <fieldset className="space-y-3">
                <legend className="body-4 text-ink">
                  Horarios disponibles
                </legend>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {slots.map((slot) => (
                    <SlotButton
                      key={`${slot.slotTime}-${slot.tableId}`}
                      slot={slot}
                      selected={selectedSlot?.slotTime === slot.slotTime}
                      onSelect={(chosen) => {
                        setSelectedSlot(chosen);
                        setGlobalError(null);
                      }}
                    />
                  ))}
                </div>
              </fieldset>

          <div className="flex flex-col gap-3 border-t border-ink/12 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Button variant="ghost" size="md" onClick={() => setStep(1)}>
                  Volver
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  disabled={!selectedSlot}
                  onClick={() => setStep(3)}
                >
                  Continuar con tus datos
                </Button>
              </div>
            </>
          ) : (
            <div className="space-y-6 rounded-xl border border-ink/15 bg-white p-5 sm:p-6">
              <div className="space-y-2">
                <h4 className="heading-6 text-ink">
                  Sin mesas disponibles en este turno
                </h4>
                <p className="body-6 text-stone">
                  No encontramos disponibilidad para {partySize}{' '}
                  {partySize === 1 ? 'persona' : 'personas'} en{' '}
                  {SERVICE_LABELS[service].toLowerCase()} el {dateLabel}.
                </p>
              </div>

              {/* Alternativas */}
              {alternatives.length > 0 ? (
                <div className="space-y-3">
                  <p className="caption-1 text-ink">
                    Próximas opciones con disponibilidad:
                  </p>
                  <div className="space-y-3">
                    {alternatives.map((alt) => (
                      <div
                        key={`${alt.date}-${alt.service}`}
                        className="rounded-lg border border-ink/12 bg-paper/60 p-3 space-y-2"
                      >
                        <p className="caption-1 capitalize text-ink">
                          {alt.dateLabel} · {SERVICE_LABELS[alt.service]}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {alt.slots.map((slot) => (
                            <button
                              key={`${alt.date}-${slot.slotTime}`}
                              type="button"
                              onClick={() => {
                                setDate(alt.date);
                                setService(alt.service);
                                setSelectedSlot(slot);
                                setStep(3);
                              }}
                              className="min-h-[44px] rounded-lg border border-ember/40 bg-white px-3.5 py-2 tabular-nums button-sm text-ink hover:border-ember hover:bg-ember/10 cursor-pointer"
                            >
                              {slot.timeLabel}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleSwitchServiceAlternative}
                  >
                    Probar en {service === 'almuerzo' ? 'Cena' : 'Almuerzo'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleNextDayAlternative}
                  >
                    Ver día siguiente disponible
                  </Button>
                </div>
              )}

              <div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setWaitlistOpen((prev) => !prev)}
                >
                  {waitlistOpen
                    ? 'Ocultar lista de espera'
                    : 'Anotarme en lista de espera'}
                </Button>
              </div>

              {/* Lista de espera */}
              {waitlistOpen ? (
                <div className="border-t border-ink/12 pt-5">
                  {waitlistSuccess ? (
                    <div
                      role="status"
                      className="rounded-xl border border-ok/30 bg-ok/10 p-4 text-ok body-6"
                    >
                      Te registramos en la lista de espera para el {dateLabel}. Estar en la lista no significa tener una reserva confirmada; si se libera una mesa, te escribiremos por WhatsApp.
                    </div>
                  ) : (
                    <form onSubmit={handleWaitlistSubmit} className="space-y-4">
                      <div className="space-y-1">
                        <h5 className="title-3 text-ink">Lista de espera</h5>
                        <p className="caption-2 text-stone">
                          Estar en la lista no significa tener una reserva confirmada. Nuestro equipo te contactará por WhatsApp o teléfono únicamente si se libera un espacio acorde a tu grupo.
                        </p>
                      </div>

                      {waitlistError ? (
                        <p role="alert" className="body-6 text-danger">
                          {waitlistError}
                        </p>
                      ) : null}

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                          label="Nombre completo"
                          required
                          value={waitlistName}
                          onChange={(e) => setWaitlistName(e.target.value)}
                          placeholder="Ej. Valeria Mendoza"
                        />
                        <Input
                          label="Celular (WhatsApp)"
                          type="tel"
                          inputMode="tel"
                          required
                          value={waitlistPhone}
                          onChange={(e) => setWaitlistPhone(e.target.value)}
                          placeholder="Ej. 71234567"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                          label="Horario aproximado (opcional)"
                          type="time"
                          value={waitlistTime}
                          onChange={(e) => setWaitlistTime(e.target.value)}
                        />
                        <Input
                          label="Notas (opcional)"
                          value={waitlistNotes}
                          onChange={(e) => setWaitlistNotes(e.target.value)}
                          maxLength={300}
                          placeholder="Ej. Preferimos terraza"
                        />
                      </div>

                      <Button
                        type="submit"
                        variant="primary"
                        size="md"
                        loading={isJoiningWaitlist}
                        loadingText="Registrando..."
                      >
                        Unirme a lista de espera
                      </Button>
                    </form>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>
      ) : null}

      {/* PASO 3: Datos del comensal */}
      {step === 3 && selectedSlot ? (
        <form onSubmit={handleStep3Submit} className="space-y-6" noValidate>
          <div className="flex flex-col gap-2 border-b border-ink/12 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="heading-5 text-ink">Tus datos de contacto</h3>
              <p className="body-6 capitalize text-stone">
                {dateLabel} · {selectedSlot.timeLabel} · {partySize}{' '}
                {partySize === 1 ? 'persona' : 'personas'} ·{' '}
                {areaPreference ? AREA_LABELS[areaPreference] : 'Cualquier ambiente'}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setStep(2)}>
              Cambiar horario o ambiente
            </Button>
          </div>

          {/* Honeypot anti-spam */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="reserva-company">No completar</label>
            <input
              id="reserva-company"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Nombre completo"
              required
              autoComplete="name"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              error={fieldErrors.guestName}
              placeholder="Ej. Andrés Quispe"
            />

            <Input
              label="Celular"
              type="tel"
              inputMode="tel"
              required
              autoComplete="tel"
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              error={fieldErrors.guestPhone}
              hint="8 dígitos en Bolivia (ej. 71234567) o formato internacional (+591...)"
              placeholder="71234567"
            />
          </div>

          <Input
            label="Correo electrónico (opcional)"
            type="email"
            autoComplete="email"
            value={guestEmail}
            onChange={(e) => setGuestEmail(e.target.value)}
            error={fieldErrors.guestEmail}
            placeholder="nombre@correo.com"
          />

          <div className="space-y-1.5">
            <label htmlFor="reserva-notas" className="block body-4 text-ink">
              Observaciones o alergias (opcional)
            </label>
            <textarea
              id="reserva-notas"
              rows={3}
              maxLength={300}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              aria-describedby="reserva-notas-ayuda"
              placeholder="Ej. Alergia a frutos secos, silla para bebé, celebración..."
              className="w-full rounded-lg border border-ink/20 bg-white px-4 py-2.5 body-3 text-ink placeholder:text-stone/70 focus-visible:outline-2 focus-visible:outline-ember"
            />
            <div
              id="reserva-notas-ayuda"
              className="flex justify-between caption-2 text-stone"
            >
              <span>Máximo 300 caracteres.</span>
              <span className="tabular-nums">{notes.length}/300</span>
            </div>
            {fieldErrors.notes ? (
              <p role="alert" className="caption-2 text-danger">
                {fieldErrors.notes}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 border-t border-ink/12 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="ghost" size="md" onClick={() => setStep(2)}>
              Volver
            </Button>
            <Button type="submit" variant="primary" size="lg">
              Revisar reserva
            </Button>
          </div>
        </form>
      ) : null}

      {/* PASO 4: Resumen y confirmación */}
      {step === 4 && selectedSlot ? (
        <div className="space-y-6">
          <div className="border-b border-ink/12 pb-4">
            <h3 className="heading-5 text-ink">Revisa y confirma tu reserva</h3>
            <p className="body-6 text-stone">
              Verifica que la fecha, horario y número de celular sean correctos.
            </p>
          </div>

          <dl className="grid gap-4 rounded-xl border border-ink/12 bg-white p-5 sm:grid-cols-2">
            <div>
              <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
                Fecha y servicio
              </dt>
              <dd className="mt-1 body-1 capitalize text-ink">
                {dateLabel} · {SERVICE_LABELS[service]}
              </dd>
            </div>
            <div>
              <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
                Hora y mesa sugerida
              </dt>
              <dd className="mt-1 body-1 tabular-nums text-ink">
                {selectedSlot.tableCode === 'MANUAL'
                  ? `${selectedSlot.timeLabel} · Confirmación manual del restaurante`
                  : `${selectedSlot.timeLabel} · ${AREA_LABELS[selectedSlot.tableArea]} (Mesa ${selectedSlot.tableCode})`}
              </dd>
            </div>
            <div>
              <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
                Personas
              </dt>
              <dd className="mt-1 body-1 tabular-nums text-ink">
                {partySize} {partySize === 1 ? 'persona' : 'personas'}
              </dd>
            </div>
            <div>
              <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
                Preferencia de ambiente
              </dt>
              <dd className="mt-1 body-1 text-ink">
                {areaPreference ? AREA_LABELS[areaPreference] : 'Sin preferencia'}
              </dd>
            </div>
            <div>
              <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
                Nombre
              </dt>
              <dd className="mt-1 body-1 text-ink">{guestName.trim()}</dd>
            </div>
            <div>
              <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
                Celular
              </dt>
              <dd className="mt-1 body-1 tabular-nums text-ink">
                {guestPhone.trim()}
              </dd>
            </div>
            {guestEmail.trim() ? (
              <div>
                <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
                  Correo
                </dt>
                <dd className="mt-1 body-1 text-ink">{guestEmail.trim()}</dd>
              </div>
            ) : null}
            {notes.trim() ? (
              <div className="sm:col-span-2">
                <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
                  Observaciones
                </dt>
                <dd className="mt-1 body-6 text-ink">{notes.trim()}</dd>
              </div>
            ) : null}
          </dl>

          <div className="flex flex-col gap-3 border-t border-ink/12 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Button
              variant="ghost"
              size="md"
              onClick={() => setStep(3)}
              disabled={isSubmitting}
            >
              Editar datos
            </Button>
            <Button
              variant="primary"
              size="lg"
              loading={isSubmitting}
              loadingText="Confirmando reserva..."
              onClick={handleConfirmReservation}
            >
              Confirmar reserva
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

