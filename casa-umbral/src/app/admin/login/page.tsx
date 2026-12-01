import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { LoginForm } from '@/components/admin/LoginForm';

export const metadata: Metadata = {
  title: 'Acceso al panel',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const admin = createAdminClient();
    const { data: profile } = await admin
      .from('staff_profiles')
      .select('is_active, must_change_password')
      .eq('user_id', user.id)
      .maybeSingle();

    if (profile?.is_active) {
      if (profile.must_change_password) {
        redirect('/admin/cambiar-contrasena');
      }
      redirect('/admin');
    }
  }

  return (
    <main
      id="contenido-principal"
      className="flex min-h-screen flex-1 items-center justify-center bg-paper px-4 py-12 font-body text-ink"
    >
      <div className="w-full max-w-md rounded-xl border border-ink/15 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 border-b border-ink/10 pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone">
            Casa Umbral
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">
            Acceso al panel operativo
          </h1>
          <p className="mt-1 text-sm text-stone">
            Ingresa con tu cuenta de personal autorizada.
          </p>
        </div>

        <LoginForm />

        <div className="mt-5 border-t border-ink/10 pt-4 text-center">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-stone hover:text-ember transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M10 3L5 8l5 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Volver al sitio
          </a>
        </div>
      </div>
    </main>
  );
}
