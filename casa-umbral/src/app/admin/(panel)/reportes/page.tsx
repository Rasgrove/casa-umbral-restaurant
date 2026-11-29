import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/guards';
import {
  getDemandReport,
  getNoShowReport,
  getReservationStats,
} from '@/actions/admin-reports';
import { getTodayLaPazISO } from '@/lib/admin-constants';
import { ReportsClient } from '@/components/admin/ReportsClient';
import { IconAlertTriangle } from '@/components/admin/Icons';

export const metadata: Metadata = {
  title: 'Reportes',
};

export const dynamic = 'force-dynamic';

function subtractDaysISO(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - days));
  return dt.toISOString().slice(0, 10);
}

export default async function AdminReportesPage() {
  await requireAdmin();

  const endDate = getTodayLaPazISO();
  const startDate = subtractDaysISO(endDate, 29);

  const [statsRes, demandRes, noShowRes] = await Promise.all([
    getReservationStats(startDate, endDate),
    getDemandReport(startDate, endDate),
    getNoShowReport(startDate, endDate),
  ]);

  if (
    !statsRes.success ||
    !statsRes.data ||
    !demandRes.success ||
    !demandRes.data ||
    !noShowRes.success ||
    !noShowRes.data
  ) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-ink">Reportes operativos</h1>
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          <IconAlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            {statsRes.error ??
              demandRes.error ??
              noShowRes.error ??
              'No se pudieron generar los reportes.'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <ReportsClient
      initialStartDate={startDate}
      initialEndDate={endDate}
      initialStats={statsRes.data}
      initialDemand={demandRes.data}
      initialNoShow={noShowRes.data}
    />
  );
}
