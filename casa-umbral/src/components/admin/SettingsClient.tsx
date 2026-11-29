'use client';

import { useState, useTransition } from 'react';
import { z } from 'zod/v4';
import {
  updateSettings,
  type RestaurantSettings,
} from '@/actions/admin-settings';
import { SERVICE_LABELS, formatDateTimeBo } from '@/lib/admin-constants';
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconClock,
  IconSettings,
} from './Icons';

export interface ServicePeriodSummary {
  id: number;
  weekday: number;
  kind: 'almuerzo' | 'cena';
  opensAt: string;
  closesAt: string;
  lastSeatingAt: string;
  turnMinutes: number;
  prepMinutes: number;
}

interface SettingsClientProps {
  initialSettings: RestaurantSettings;
  servicePeriods: ServicePeriodSummary[];
}

const WEEKDAY_NAMES: Record<number, string> = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
  7: 'Domingo',
};

const settingsFormSchema = z
  .object({
    restaurantName: z.string().trim().min(2, 'El nombre del restaurante es requerido.').max(100),
    restaurantPhone: z.string().trim().max(40),
    restaurantWhatsapp: z.string().trim().max(40),
    restaurantAddress: z.string().trim().max(200),
    minAdvanceMinutes: z.number().int().min(0, 'Mínimo 0 minutos').max(10080, 'Máximo 10080 minutos'),
    maxAdvanceDays: z.number().int().min(1, 'Mínimo 1 día').max(365, 'Máximo 365 días'),
    arrivalToleranceMinutes: z.number().int().min(0, 'Mínimo 0 minutos').max(120, 'Máximo 120 minutos'),
    changeCutoffMinutes: z.number().int().min(0, 'Mínimo 0 minutos').max(10080, 'Máximo 10080 minutos'),
    manualConfirmOver: z.number().int().min(1, 'Mínimo 1 persona').max(20, 'Máximo 20 personas'),
    maxPartyOnline: z.number().int().min(1, 'Mínimo 1 persona').max(20, 'Máximo 20 personas'),
  })
  .superRefine((val, ctx) => {
    if (val.manualConfirmOver > val.maxPartyOnline) {
      ctx.addIssue({
        code: 'custom',
        message:
          'El umbral de confirmación manual no puede superar el máximo de personas permitido online.',
      });
    }
  });

export function SettingsClient({
  initialSettings,
  servicePeriods,
}: SettingsClientProps) {
  const [savedSettings, setSavedSettings] = useState<RestaurantSettings>(initialSettings);

  const [restaurantName, setRestaurantName] = useState(initialSettings.restaurantName);
  const [restaurantPhone, setRestaurantPhone] = useState(initialSettings.restaurantPhone ?? '');
  const [restaurantWhatsapp, setRestaurantWhatsapp] = useState(
    initialSettings.restaurantWhatsapp ?? ''
  );
  const [restaurantAddress, setRestaurantAddress] = useState(
    initialSettings.restaurantAddress ?? ''
  );

  const [minAdvanceMinutes, setMinAdvanceMinutes] = useState(
    String(initialSettings.minAdvanceMinutes)
  );
  const [maxAdvanceDays, setMaxAdvanceDays] = useState(String(initialSettings.maxAdvanceDays));
  const [arrivalToleranceMinutes, setArrivalToleranceMinutes] = useState(
    String(initialSettings.arrivalToleranceMinutes)
  );
  const [changeCutoffMinutes, setChangeCutoffMinutes] = useState(
    String(initialSettings.changeCutoffMinutes)
  );
  const [manualConfirmOver, setManualConfirmOver] = useState(
    String(initialSettings.manualConfirmOver)
  );
  const [maxPartyOnline, setMaxPartyOnline] = useState(String(initialSettings.maxPartyOnline));

  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const parsed = settingsFormSchema.safeParse({
      restaurantName,
      restaurantPhone,
      restaurantWhatsapp,
      restaurantAddress,
      minAdvanceMinutes: Number(minAdvanceMinutes),
      maxAdvanceDays: Number(maxAdvanceDays),
      arrivalToleranceMinutes: Number(arrivalToleranceMinutes),
      changeCutoffMinutes: Number(changeCutoffMinutes),
      manualConfirmOver: Number(manualConfirmOver),
      maxPartyOnline: Number(maxPartyOnline),
    });

    if (!parsed.success) {
      setFeedback({
        type: 'error',
        text: parsed.error.issues[0]?.message ?? 'Revisa los valores del formulario.',
      });
      return;
    }

    startTransition(async () => {
      const res = await updateSettings({
        restaurantName: parsed.data.restaurantName,
        restaurantPhone: parsed.data.restaurantPhone || null,
        restaurantWhatsapp: parsed.data.restaurantWhatsapp || null,
        restaurantAddress: parsed.data.restaurantAddress || null,
        minAdvanceMinutes: parsed.data.minAdvanceMinutes,
        maxAdvanceDays: parsed.data.maxAdvanceDays,
        arrivalToleranceMinutes: parsed.data.arrivalToleranceMinutes,
        changeCutoffMinutes: parsed.data.changeCutoffMinutes,
        manualConfirmOver: parsed.data.manualConfirmOver,
        maxPartyOnline: parsed.data.maxPartyOnline,
      });

      if (!res.success || !res.data) {
        setFeedback({
          type: 'error',
          text: res.error ?? 'No se pudo guardar la configuración.',
        });
        return;
      }

      setSavedSettings(res.data);
      setFeedback({
        type: 'ok',
        text: 'Configuración guardada correctamente.',
      });
    });
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2 border-b border-ink/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Configuración del restaurante</h1>
          <p className="text-sm text-stone">
            Parámetros de reservas en línea, tiempos de operación y datos de contacto
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-stone">
          <IconClock className="h-4 w-4 shrink-0" />
          <span>Última actualización: {formatDateTimeBo(savedSettings.updatedAt)}</span>
        </div>
      </header>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-ok/30 bg-ok/10 text-ok'
              : 'border-danger/30 bg-danger/10 text-danger'
          }`}
        >
          {feedback.type === 'ok' ? (
            <IconCheckCircle className="h-4 w-4 shrink-0" />
          ) : (
            <IconAlertTriangle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Datos del restaurante */}
        <section className="rounded-xl border border-ink/10 bg-white p-5">
          <div className="mb-4 flex items-center gap-2 border-b border-ink/10 pb-3">
            <IconSettings className="h-4 w-4 text-ember" />
            <h2 className="text-base font-semibold text-ink">Identidad y contacto</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cfg-name" className="mb-1 block text-xs font-semibold text-ink">
                Nombre comercial
              </label>
              <input
                id="cfg-name"
                type="text"
                required
                value={restaurantName}
                onChange={(e) => setRestaurantName(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cfg-phone" className="mb-1 block text-xs font-semibold text-ink">
                Teléfono de recepción
              </label>
              <input
                id="cfg-phone"
                type="text"
                value={restaurantPhone}
                onChange={(e) => setRestaurantPhone(e.target.value)}
                placeholder="+591 2 2440000"
                className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cfg-whatsapp" className="mb-1 block text-xs font-semibold text-ink">
                WhatsApp de reservas
              </label>
              <input
                id="cfg-whatsapp"
                type="text"
                value={restaurantWhatsapp}
                onChange={(e) => setRestaurantWhatsapp(e.target.value)}
                placeholder="+591 70000000"
                className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cfg-address" className="mb-1 block text-xs font-semibold text-ink">
                Dirección
              </label>
              <input
                id="cfg-address"
                type="text"
                value={restaurantAddress}
                onChange={(e) => setRestaurantAddress(e.target.value)}
                placeholder="Zona Sopocachi, La Paz"
                className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Reglas de reservas y tiempos */}
        <section className="rounded-xl border border-ink/10 bg-white p-5">
          <div className="mb-4 flex items-center gap-2 border-b border-ink/10 pb-3">
            <IconClock className="h-4 w-4 text-ember" />
            <h2 className="text-base font-semibold text-ink">Reglas de reservas y ventanas</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="cfg-min-adv" className="mb-1 block text-xs font-semibold text-ink">
                Anticipación mínima (minutos)
              </label>
              <input
                id="cfg-min-adv"
                type="number"
                min={0}
                max={10080}
                required
                value={minAdvanceMinutes}
                onChange={(e) => setMinAdvanceMinutes(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
              />
              <p className="mt-1 text-xs text-stone">
                Tiempo mínimo antes del turno para reservar en línea.
              </p>
            </div>

            <div>
              <label htmlFor="cfg-max-days" className="mb-1 block text-xs font-semibold text-ink">
                Anticipación máxima (días)
              </label>
              <input
                id="cfg-max-days"
                type="number"
                min={1}
                max={365}
                required
                value={maxAdvanceDays}
                onChange={(e) => setMaxAdvanceDays(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
              />
              <p className="mt-1 text-xs text-stone">
                Horizonte máximo futuro visible en el calendario web.
              </p>
            </div>

            <div>
              <label htmlFor="cfg-tol" className="mb-1 block text-xs font-semibold text-ink">
                Tolerancia de llegada (minutos)
              </label>
              <input
                id="cfg-tol"
                type="number"
                min={0}
                max={120}
                required
                value={arrivalToleranceMinutes}
                onChange={(e) => setArrivalToleranceMinutes(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
              />
              <p className="mt-1 text-xs text-stone">
                Minutos de espera antes de considerar ausencia.
              </p>
            </div>

            <div>
              <label htmlFor="cfg-cutoff" className="mb-1 block text-xs font-semibold text-ink">
                Límite para cambios/cancelación (min)
              </label>
              <input
                id="cfg-cutoff"
                type="number"
                min={0}
                max={10080}
                required
                value={changeCutoffMinutes}
                onChange={(e) => setChangeCutoffMinutes(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
              />
              <p className="mt-1 text-xs text-stone">
                Antelación requerida para que el cliente modifique su reserva.
              </p>
            </div>

            <div>
              <label htmlFor="cfg-manual-over" className="mb-1 block text-xs font-semibold text-ink">
                Confirmación manual desde (personas)
              </label>
              <input
                id="cfg-manual-over"
                type="number"
                min={1}
                max={20}
                required
                value={manualConfirmOver}
                onChange={(e) => setManualConfirmOver(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
              />
              <p className="mt-1 text-xs text-stone">
                Grupos mayores a este número pasan a estado Pendiente.
              </p>
            </div>

            <div>
              <label htmlFor="cfg-max-party" className="mb-1 block text-xs font-semibold text-ink">
                Máximo de personas online
              </label>
              <input
                id="cfg-max-party"
                type="number"
                min={1}
                max={20}
                required
                value={maxPartyOnline}
                onChange={(e) => setMaxPartyOnline(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink focus:border-ember focus:outline-none"
              />
              <p className="mt-1 text-xs text-stone">
                Tope por reserva en la web (debe ser ≥ al umbral manual).
              </p>
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="min-h-[44px] rounded-lg bg-ember px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ember/90 disabled:opacity-60"
          >
            {isPending ? 'Guardando configuración...' : 'Guardar cambios'}
          </button>
        </div>
      </form>

      {/* Referencia de turnos configurados en base de datos */}
      <section className="overflow-hidden rounded-xl border border-ink/10 bg-white">
        <div className="border-b border-ink/10 bg-paper-warm px-5 py-3">
          <h2 className="text-sm font-semibold text-ink">
            Horarios de servicio configurados (solo lectura)
          </h2>
          <p className="text-xs text-stone">
            Casa Umbral cierra los lunes y atiende en turnos de almuerzo y cena (hora Bolivia).
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Horarios de servicio por día y turno</caption>
            <thead className="border-b border-ink/10 bg-paper/60 text-xs font-semibold uppercase tracking-wide text-stone">
              <tr>
                <th scope="col" className="px-4 py-2.5">Día</th>
                <th scope="col" className="px-4 py-2.5">Servicio</th>
                <th scope="col" className="px-4 py-2.5">Apertura</th>
                <th scope="col" className="px-4 py-2.5">Último ingreso</th>
                <th scope="col" className="px-4 py-2.5">Cierre</th>
                <th scope="col" className="px-4 py-2.5">Turno / Prep.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {servicePeriods.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-stone">
                    No hay períodos de servicio registrados.
                  </td>
                </tr>
              ) : (
                servicePeriods.map((period) => (
                  <tr key={period.id}>
                    <td className="px-4 py-2.5 font-medium text-ink">
                      {WEEKDAY_NAMES[period.weekday] ?? `Día ${period.weekday}`}
                    </td>
                    <td className="px-4 py-2.5 text-ink">{SERVICE_LABELS[period.kind]}</td>
                    <td className="px-4 py-2.5 font-mono text-xs text-ink">
                      {period.opensAt.slice(0, 5)}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-ink">
                      {period.lastSeatingAt.slice(0, 5)}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-ink">
                      {period.closesAt.slice(0, 5)}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-stone">
                      {period.turnMinutes} min + {period.prepMinutes} min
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
