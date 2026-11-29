'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { StaffRole } from '@/lib/auth/guards';
import { ROLE_LABELS } from '@/lib/admin-constants';
import { logoutAdminAction } from '@/actions/admin-auth';
import {
  IconCalendar,
  IconChart,
  IconClose,
  IconHome,
  IconLogout,
  IconMenu,
  IconSettings,
  IconShield,
  IconTable,
  IconUsers,
  IconUtensils,
} from './Icons';

interface AdminSidebarProps {
  userName: string;
  userRole: StaffRole;
}

interface NavItem {
  href: string;
  label: string;
  adminOnly?: boolean;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: '/admin',
    label: 'Resumen',
    icon: <IconHome className="h-5 w-5" />,
  },
  {
    href: '/admin/reservas',
    label: 'Reservas',
    icon: <IconCalendar className="h-5 w-5" />,
  },
  {
    href: '/admin/mesas',
    label: 'Mesas',
    icon: <IconTable className="h-5 w-5" />,
  },
  {
    href: '/admin/menu',
    label: 'Menú',
    icon: <IconUtensils className="h-5 w-5" />,
  },
  {
    href: '/admin/clientes',
    label: 'Clientes',
    adminOnly: true,
    icon: <IconUsers className="h-5 w-5" />,
  },
  {
    href: '/admin/usuarios',
    label: 'Usuarios',
    adminOnly: true,
    icon: <IconShield className="h-5 w-5" />,
  },
  {
    href: '/admin/configuracion',
    label: 'Configuración',
    adminOnly: true,
    icon: <IconSettings className="h-5 w-5" />,
  },
  {
    href: '/admin/reportes',
    label: 'Reportes',
    adminOnly: true,
    icon: <IconChart className="h-5 w-5" />,
  },
];

export function AdminSidebar({ userName, userRole }: AdminSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || userRole === 'admin_general'
  );

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-night text-paper">
      <div>
        <div className="flex items-center justify-between border-b border-paper/10 px-4 py-4">
          <div>
            <p className="text-base font-semibold tracking-tight text-paper">
              Casa Umbral
            </p>
            <p className="text-xs text-paper/65">Panel operativo</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Cerrar menú de navegación"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-paper/80 hover:bg-paper/10 lg:hidden"
          >
            <IconClose className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Navegación del panel" className="px-3 py-4 space-y-1">
          {visibleItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-ember text-white font-semibold'
                    : 'text-paper/80 hover:bg-paper/10 hover:text-paper'
                }`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-paper/10 p-4 space-y-3">
        <div className="rounded-lg bg-night-soft px-3 py-2.5">
          <p className="truncate text-sm font-semibold text-paper">{userName}</p>
          <p className="truncate text-xs text-paper/75">{ROLE_LABELS[userRole]}</p>
        </div>

        <form action={logoutAdminAction}>
          <button
            type="submit"
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-paper/20 px-3 py-2 text-sm font-medium text-paper/90 transition-colors hover:bg-paper/10"
          >
            <IconLogout className="h-4 w-4" />
            <span>Cerrar sesión</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Barra superior móvil */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink/10 bg-night px-4 py-2 text-paper lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-expanded={mobileOpen}
          aria-label="Abrir menú de navegación"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md hover:bg-paper/10"
        >
          <IconMenu className="h-6 w-6" />
        </button>
        <span className="text-sm font-semibold">Casa Umbral — Panel</span>
        <span className="text-xs text-paper/75 truncate max-w-[110px]">{userName}</span>
      </header>

      {/* Drawer móvil */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menú lateral">
          <div
            className="fixed inset-0 bg-night/70"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl">
            {navContent}
          </aside>
        </div>
      )}

      {/* Sidebar fijo escritorio / tablet horizontal */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:block lg:w-64">
        {navContent}
      </aside>
    </>
  );
}
