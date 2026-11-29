import type { Metadata } from 'next';
import { requireAuth } from '@/lib/auth/guards';
import { getCategories, getDishes } from '@/actions/admin-menu';
import { MenuClient } from '@/components/admin/MenuClient';

export const metadata: Metadata = {
  title: 'Menú',
};

export const dynamic = 'force-dynamic';

export default async function AdminMenuPage() {
  const staff = await requireAuth();

  const [categoriesRes, dishesRes] = await Promise.all([
    getCategories(),
    getDishes(),
  ]);

  return (
    <MenuClient
      initialCategories={categoriesRes.success ? (categoriesRes.data ?? []) : []}
      initialDishes={dishesRes.success ? (dishesRes.data ?? []) : []}
      userRole={staff.role}
    />
  );
}
