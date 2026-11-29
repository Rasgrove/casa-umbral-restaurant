'use client';

import Link from 'next/link';
import type { CreatedReservationResult } from '@/actions/public-reservations';
import { siteConfig } from '@/site.config';
import { AREA_LABELS, SERVICE_LABELS } from '@/lib/admin-constants';
import { whatsappReservationUrl } from '@/lib/whatsapp';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface ConfirmationCardProps {
  result: CreatedReservationResult;
  dateLabel: string;
  timeLabel: string;
  partySize: number;
  service: 'almuerzo' | 'cena';
  guestName: string;
  onReset: () => void;
}

export function ConfirmationCard({
  result,
  dateLabel,
  timeLabel,
  partySize,
  service,
  guestName,
  onReset,
}: ConfirmationCardProps) {
  const whatsappHref = whatsappReservationUrl({
    code: result.code,
    date: dateLabel,
    time: timeLabel,
    partySize,
    guestName,
  });

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-ink/15 bg-white p-6 sm:p-8 text-ink space-y-6"
    >
      <div className="flex flex-col gap-3 border-b border-ink/12 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="caption-4 uppercase tracking-[0.16em] text-stone">
            Solicitud registrada
          </p>
          <h3 className="heading-4 text-ink">
            {result.needsManualReview
              ? 'Reserva pendiente de confirmación'
              : 'Mesa confirmada'}
          </h3>
        </div>

        {result.needsManualReview ? (
          <Badge variant="warn">Pendiente de confirmación</Badge>
        ) : (
          <Badge variant="ok">Confirmada</Badge>
        )}
      </div>

      <div className="rounded-xl border border-brass/40 bg-paper p-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="caption-4 uppercase tracking-[0.16em] text-stone">
            Código de reserva
          </span>
          <p className="mt-1 heading-3 tabular-nums tracking-wide text-ember">
            {result.code}
          </p>
        </div>
        <p className="body-6 text-stone max-w-xs">
          Guarda este código junto con tu número de celular para consultar o gestionar tu reserva.
        </p>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 border-b border-ink/12 pb-6">
        <div>
          <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
            A nombre de
          </dt>
          <dd className="mt-1 body-1 text-ink">{guestName}</dd>
        </div>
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
            Horario y personas
          </dt>
          <dd className="mt-1 body-1 tabular-nums text-ink">
            {timeLabel} · {partySize} {partySize === 1 ? 'persona' : 'personas'}
          </dd>
        </div>
        <div>
          <dt className="caption-4 uppercase tracking-[0.14em] text-stone">
            Mesa asignada
          </dt>
          <dd className="mt-1 body-1 text-ink">
            {result.assignedTableCode && result.assignedTableArea
              ? `Mesa ${result.assignedTableCode} (${AREA_LABELS[result.assignedTableArea]})`
              : 'Por asignar por el restaurante'}
          </dd>
        </div>
      </dl>

      {result.needsManualReview ? (
        <div className="rounded-xl border border-warn/35 bg-warn/10 p-4 body-6 text-ink">
          Para grupos mayores a {siteConfig.reservation.manualConfirmOver} personas o asignaciones especiales, nuestro equipo confirmará la disposición de mesas por WhatsApp.
        </div>
      ) : (
        <p className="caption-2 text-stone tabular-nums">
          Tolerancia de llegada: {siteConfig.reservation.arrivalToleranceMinutes} minutos. Si necesitas modificar o cancelar, puedes hacerlo hasta 2 horas antes del horario reservado.
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-ok px-5 py-2.5 button-md text-white transition-colors duration-200 hover:bg-ok/90"
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            className="h-4 w-4 shrink-0"
            aria-hidden="true"
          >
            <path
              d="M10 2.5a7.5 7.5 0 00-6.5 11.2L2.5 17.5l3.9-1A7.5 7.5 0 1010 2.5z"
              strokeLinejoin="round"
            />
            <path d="M7.5 7.8c.3-.5.7-.5 1-.2l.8 1c.2.2.1.5 0 .8l-.4.5c.4.8 1.2 1.6 2 2l.5-.4c.3-.1.6-.2.8 0l1 .8c.3.3.3.7-.2 1-.7.5-1.7.6-2.8 0-1.5-.8-2.7-2-3.5-3.5-.6-1.1-.5-2.1 0-2.8z" />
          </svg>
          <span>Enviar comprobante por WhatsApp</span>
        </a>

        <Link
          href={`/reserva/gestionar?codigo=${encodeURIComponent(result.code)}`}
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-ink/20 px-5 py-2.5 button-sm text-ink transition-colors duration-200 hover:bg-paper-warm"
        >
          Gestionar esta reserva
        </Link>

        <Button variant="ghost" size="md" onClick={onReset}>
          Hacer otra reserva
        </Button>
      </div>
    </div>
  );
}
