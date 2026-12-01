import type { Metadata } from 'next';
import { requireAuth } from '@/lib/auth/guards';
import {
  getMonthlyReservationCounts,
  getReservations,
  getWaitlist,
} from '@/actions/admin-reservations';
import { getTables } from '@/actions/admin-tables';
import { getCurrentMonthLaPaz, getTodayLaPazISO } from '@/lib/admin-constants';
import { ReservationsClient } from '@/components/admin/ReservationsClient';

export const metadata: Metadata = {
  title: 'Reservas',
};

export const dynamic = 'force-dynamic';

export default async function AdminReservasPage({
  searchParams,
}: {
  searchParams: Promise<{ fecha?: string; nueva?: string }>;
}) {
  const staff = await requireAuth();
  const params = await searchParams;

  const initialDate =
    params.fecha && /^\d{4}-\d{2}-\d{2}$/.test(params.fecha)
      ? params.fecha
      : '';
  const initialMonth =
    (initialDate || getTodayLaPazISO()).slice(0, 7) || getCurrentMonthLaPaz();

  const [resResult, waitlistResult, monthResult, tablesResult] = await Promise.all([
    getReservations(initialDate ? { date: initialDate } : {}),
    getWaitlist(),
    getMonthlyReservationCounts(initialMonth),
    getTables(),
  ]);

  return (
    <ReservationsClient
      initialDate={initialDate}
      initialReservations={resResult.success ? (resResult.data ?? []) : []}
      initialWaitlist={waitlistResult.success ? (waitlistResult.data ?? []) : []}
      initialMonthCounts={monthResult.success ? (monthResult.data ?? []) : []}
      tables={tablesResult.success ? (tablesResult.data ?? []) : []}
      userRole={staff.role}
      openCreateInitially={params.nueva === '1'}
    />
  );
}
