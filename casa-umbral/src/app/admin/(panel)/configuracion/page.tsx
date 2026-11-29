import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/guards';
import { getSettings } from '@/actions/admin-settings';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  SettingsClient,
  type ServicePeriodSummary,
} from '@/components/admin/SettingsClient';
import { IconAlertTriangle } from '@/components/admin/Icons';

export const metadata: Metadata = {
  title: 'Configuración',
};

export const dynamic = 'force-dynamic';

export default async function AdminConfiguracionPage() {
  await requireAdmin();

  const admin = createAdminClient();
  const [settingsRes, periodsRes] = await Promise.all([
    getSettings(),
    admin
      .from('service_periods')
      .select('id, weekday, kind, opens_at, closes_at, last_seating_at, turn_minutes, prep_minutes')
      .order('weekday', { ascending: true })
      .order('opens_at', { ascending: true }),
  ]);

  if (!settingsRes.success || !settingsRes.data) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-ink">Configuración del restaurante</h1>
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          <IconAlertTriangle className="h-4 w-4 shrink-0" />
          <span>{settingsRes.error ?? 'No se pudo cargar la configuración.'}</span>
        </div>
      </div>
    );
  }

  const servicePeriods: ServicePeriodSummary[] = (periodsRes.data ?? []).map((p) => ({
    id: p.id,
    weekday: p.weekday,
    kind: p.kind as 'almuerzo' | 'cena',
    opensAt: p.opens_at,
    closesAt: p.closes_at,
    lastSeatingAt: p.last_seating_at,
    turnMinutes: p.turn_minutes,
    prepMinutes: p.prep_minutes,
  }));

  return (
    <SettingsClient
      initialSettings={settingsRes.data}
      servicePeriods={servicePeriods}
    />
  );
}
