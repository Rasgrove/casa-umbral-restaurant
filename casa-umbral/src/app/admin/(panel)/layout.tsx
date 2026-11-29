import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/auth/guards';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export const metadata: Metadata = {
  title: {
    default: 'Panel operativo',
    template: '%s | Panel Casa Umbral',
  },
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const staff = await requireAuth();

  if (staff.must_change_password) {
    redirect('/admin/cambiar-contrasena');
  }

  return (
    <div className="min-h-screen bg-paper font-body text-ink">
      <AdminSidebar userName={staff.full_name} userRole={staff.role} />
      <div className="lg:pl-64">
        <main id="contenido-principal" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
