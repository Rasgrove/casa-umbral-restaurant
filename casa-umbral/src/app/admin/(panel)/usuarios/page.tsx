import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/guards';
import { getStaffUsers } from '@/actions/admin-users';
import { UsersClient } from '@/components/admin/UsersClient';
import { IconAlertTriangle } from '@/components/admin/Icons';

export const metadata: Metadata = {
  title: 'Usuarios',
};

export const dynamic = 'force-dynamic';

export default async function AdminUsuariosPage() {
  const currentAdmin = await requireAdmin();
  const res = await getStaffUsers();

  if (!res.success || !res.data) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-ink">Usuarios del personal</h1>
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          <IconAlertTriangle className="h-4 w-4 shrink-0" />
          <span>{res.error ?? 'No se pudo cargar la lista de usuarios.'}</span>
        </div>
      </div>
    );
  }

  return (
    <UsersClient
      initialUsers={res.data}
      currentUserId={currentAdmin.user_id}
    />
  );
}
