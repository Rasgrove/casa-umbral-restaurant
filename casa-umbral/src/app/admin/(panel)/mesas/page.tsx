import type { Metadata } from 'next';
import { requireAuth } from '@/lib/auth/guards';
import { getBlocks, getTables } from '@/actions/admin-tables';
import { TablesClient } from '@/components/admin/TablesClient';

export const metadata: Metadata = {
  title: 'Mesas',
};

export const dynamic = 'force-dynamic';

export default async function AdminMesasPage() {
  const staff = await requireAuth();

  const [tablesRes, blocksRes] = await Promise.all([getTables(), getBlocks()]);

  return (
    <TablesClient
      initialTables={tablesRes.success ? (tablesRes.data ?? []) : []}
      initialBlocks={blocksRes.success ? (blocksRes.data ?? []) : []}
      userRole={staff.role}
    />
  );
}
