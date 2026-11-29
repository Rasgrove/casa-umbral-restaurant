import {
  DERIVED_TABLE_STATUS_LABELS,
  DISH_AVAILABILITY_LABELS,
  RESERVATION_STATUS_LABELS,
  WAITLIST_STATUS_LABELS,
} from '@/lib/admin-constants';
import type { ReservationStatus, WaitlistStatus } from '@/actions/admin-reservations';
import type { DerivedTableStatus } from '@/actions/admin-tables';
import type { DishAvailability } from '@/actions/admin-menu';
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconClock,
  IconLock,
  IconSparkle,
  IconUsers,
  IconXCircle,
} from './Icons';

type BadgeTone = 'ok' | 'warn' | 'danger' | 'neutral' | 'ember';

const TONE_CLASSES: Record<BadgeTone, string> = {
  ok: 'bg-ok/12 text-ok border-ok/30',
  warn: 'bg-warn/12 text-warn border-warn/35',
  danger: 'bg-danger/12 text-danger border-danger/30',
  ember: 'bg-ember/12 text-ember border-ember/30',
  neutral: 'bg-stone/12 text-stone border-stone/30',
};

function BadgeShell({
  tone,
  icon,
  label,
}: {
  tone: BadgeTone;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${TONE_CLASSES[tone]}`}
    >
      <span className="h-3.5 w-3.5 shrink-0">{icon}</span>
      <span>{label}</span>
    </span>
  );
}

export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  const label = RESERVATION_STATUS_LABELS[status];
  switch (status) {
    case 'confirmada':
      return <BadgeShell tone="ok" icon={<IconCheckCircle className="h-3.5 w-3.5" />} label={label} />;
    case 'pendiente':
      return <BadgeShell tone="warn" icon={<IconClock className="h-3.5 w-3.5" />} label={label} />;
    case 'sentada':
      return <BadgeShell tone="ember" icon={<IconUsers className="h-3.5 w-3.5" />} label={label} />;
    case 'finalizada':
      return <BadgeShell tone="neutral" icon={<IconCheckCircle className="h-3.5 w-3.5" />} label={label} />;
    case 'cancelada':
      return <BadgeShell tone="danger" icon={<IconXCircle className="h-3.5 w-3.5" />} label={label} />;
    case 'no_presentado':
      return <BadgeShell tone="danger" icon={<IconAlertTriangle className="h-3.5 w-3.5" />} label={label} />;
  }
}

export function FloorStatusBadge({ status }: { status: DerivedTableStatus }) {
  const label = DERIVED_TABLE_STATUS_LABELS[status];
  switch (status) {
    case 'libre':
      return <BadgeShell tone="ok" icon={<IconCheckCircle className="h-3.5 w-3.5" />} label={label} />;
    case 'reservada':
      return <BadgeShell tone="ember" icon={<IconClock className="h-3.5 w-3.5" />} label={label} />;
    case 'ocupada':
      return <BadgeShell tone="danger" icon={<IconUsers className="h-3.5 w-3.5" />} label={label} />;
    case 'pendiente_preparacion':
      return <BadgeShell tone="warn" icon={<IconSparkle className="h-3.5 w-3.5" />} label={label} />;
    case 'fuera_de_servicio':
      return <BadgeShell tone="neutral" icon={<IconLock className="h-3.5 w-3.5" />} label={label} />;
  }
}

export function DishAvailabilityBadge({ availability }: { availability: DishAvailability }) {
  const label = DISH_AVAILABILITY_LABELS[availability];
  switch (availability) {
    case 'disponible':
      return <BadgeShell tone="ok" icon={<IconCheckCircle className="h-3.5 w-3.5" />} label={label} />;
    case 'agotado_hoy':
      return <BadgeShell tone="warn" icon={<IconAlertTriangle className="h-3.5 w-3.5" />} label={label} />;
    case 'no_disponible_temporalmente':
      return <BadgeShell tone="danger" icon={<IconXCircle className="h-3.5 w-3.5" />} label={label} />;
  }
}

export function WaitlistStatusBadge({ status }: { status: WaitlistStatus }) {
  const label = WAITLIST_STATUS_LABELS[status];
  switch (status) {
    case 'activa':
      return <BadgeShell tone="warn" icon={<IconClock className="h-3.5 w-3.5" />} label={label} />;
    case 'contactada':
      return <BadgeShell tone="ember" icon={<IconAlertTriangle className="h-3.5 w-3.5" />} label={label} />;
    case 'convertida':
      return <BadgeShell tone="ok" icon={<IconCheckCircle className="h-3.5 w-3.5" />} label={label} />;
    case 'descartada':
      return <BadgeShell tone="neutral" icon={<IconXCircle className="h-3.5 w-3.5" />} label={label} />;
  }
}
