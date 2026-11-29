import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/auth/guards';
import { logoutAdminAction } from '@/actions/admin-auth';
import { ChangePasswordForm } from '@/components/admin/ChangePasswordForm';

export const metadata: Metadata = {
  title: 'Cambiar contraseña',
  robots: { index: false, follow: false },
};

export default async function ChangePasswordPage() {
  const staff = await requireAuth();

  if (!staff.must_change_password) {
    redirect('/admin');
  }

  return (
    <main
      id="contenido-principal"
      className="flex min-h-screen flex-1 items-center justify-center bg-paper px-4 py-12 font-body text-ink"
    >
      <div className="w-full max-w-md rounded-xl border border-ink/15 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 border-b border-ink/10 pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-warn">
            Cambio obligatorio de contraseña
          </p>
          <h1 className="mt-1 text-xl font-semibold text-ink">
            Hola, {staff.full_name}
          </h1>
          <p className="mt-1 text-sm text-stone">
            Por seguridad, debes definir una contraseña personal de al menos 12 caracteres antes de acceder al panel.
          </p>
        </div>

        <ChangePasswordForm />

        <form action={logoutAdminAction} className="mt-4">
          <button
            type="submit"
            className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-ink/20 px-4 py-2 text-sm font-medium text-stone hover:bg-paper"
          >
            Cerrar sesión
          </button>
        </form>
      </div>
    </main>
  );
}
