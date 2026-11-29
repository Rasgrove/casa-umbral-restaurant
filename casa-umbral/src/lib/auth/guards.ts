import 'server-only';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { redirect } from 'next/navigation';

export type StaffRole = 'admin_general' | 'admin_menu_reservas';

interface StaffProfile {
  user_id: string;
  full_name: string;
  role: StaffRole;
  is_active: boolean;
  must_change_password: boolean;
}

/**
 * Verifica autenticación y rol del staff.
 * Lee rol de staff_profiles (nunca de user_metadata).
 * Redirige a /admin/login si no cumple.
 */
export async function requireRole(
  ...allowedRoles: StaffRole[]
): Promise<StaffProfile> {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/admin/login');
  }

  // Leer perfil desde la DB con cliente admin (bypass RLS)
  const admin = createAdminClient();
  const { data: profile, error: profileError } = await admin
    .from('staff_profiles')
    .select('user_id, full_name, role, is_active, must_change_password')
    .eq('user_id', user.id)
    .single();

  if (profileError || !profile) {
    redirect('/admin/login');
  }

  if (!profile.is_active) {
    // Cerrar sesión si está desactivado
    await supabase.auth.signOut();
    redirect('/admin/login');
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(profile.role)) {
    redirect('/admin');
  }

  return profile as StaffProfile;
}

/** Verifica que sea cualquier admin autenticado y activo. */
export async function requireAuth(): Promise<StaffProfile> {
  return requireRole();
}

/** Verifica que sea Administrador general. */
export async function requireAdmin(): Promise<StaffProfile> {
  return requireRole('admin_general');
}

