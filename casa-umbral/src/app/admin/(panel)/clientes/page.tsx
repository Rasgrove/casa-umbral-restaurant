import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/guards';
import { getCustomers } from '@/actions/admin-customers';
import { CustomersClient } from '@/components/admin/CustomersClient';
import { IconAlertTriangle } from '@/components/admin/Icons';

export const metadata: Metadata = {
  title: 'Clientes',
};

export const dynamic = 'force-dynamic';

export default async function AdminClientesPage() {
  await requireAdmin();

  const res = await getCustomers();

  if (!res.success || !res.data) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-ink">Clientes</h1>
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          <IconAlertTriangle className="h-4 w-4 shrink-0" />
          <span>{res.error ?? 'No se pudo cargar el listado de clientes.'}</span>
        </div>
      </div>
    );
  }

  return <CustomersClient initialCustomers={res.data} />;
}
