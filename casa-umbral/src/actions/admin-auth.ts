'use server';

import 'server-only';

import { redirect } from 'next/navigation';
import { z } from 'zod/v4';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { loginSchema } from '@/lib/validators/schemas';

export interface AuthActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

const changePasswordSchema = z
  .object({
    password: z
      .string()
      .min(12, 'La contraseña debe tener al menos 12 caracteres')
      .max(128, 'La contraseña no debe superar 128 caracteres'),
    confirmPassword: z.string(),
  })
  .refine((val) => val.password === val.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  });

/**
 * Inicia sesión del personal administrativo usando Supabase SSR.
 * Verifica existencia y estado activo en staff_profiles sin filtrar detalles al cliente.
 */
export async function loginAdminAction(input: {
  email: string;
  password: string;
}): Promise<AuthActionResult<{ mustChangePassword: boolean }>> {
  const parsed = loginSchema.safeParse({
    email: input.email?.trim().toLowerCase(),
    password: input.password,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Credenciales inválidas.',
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return {
        success: false,
        error: 'Correo o contraseña incorrectos.',
      };
    }

    const admin = createAdminClient();
    const { data: profile, error: profileError } = await admin
      .from('staff_profiles')
      .select('user_id, is_active, must_change_password')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (profileError || !profile || !profile.is_active) {
      await supabase.auth.signOut();
      return {
        success: false,
        error: 'Correo o contraseña incorrectos.',
      };
    }

    return {
      success: true,
      data: {
        mustChangePassword: Boolean(profile.must_change_password),
      },
    };
  } catch {
    return {
      success: false,
      error: 'No se pudo iniciar sesión. Intente nuevamente.',
    };
  }
}

/**
 * Cierra la sesión actual y redirige al login administrativo.
 */
export async function logoutAdminAction(): Promise<never> {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect('/admin/login');
}

/**
 * Actualiza la contraseña del usuario autenticado y limpia must_change_password.
 */
export async function changeOwnPasswordAction(input: {
  password: string;
  confirmPassword: string;
}): Promise<AuthActionResult> {
  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Contraseña inválida.',
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return {
        success: false,
        error: 'Sesión expirada. Inicie sesión nuevamente.',
      };
    }

    const admin = createAdminClient();
    const { data: profile, error: profileError } = await admin
      .from('staff_profiles')
      .select('user_id, is_active')
      .eq('user_id', user.id)
      .maybeSingle();

    if (profileError || !profile || !profile.is_active) {
      await supabase.auth.signOut();
      return {
        success: false,
        error: 'Cuenta no autorizada.',
      };
    }

    const { error: updateAuthError } = await supabase.auth.updateUser({
      password: parsed.data.password,
    });

    if (updateAuthError) {
      return {
        success: false,
        error: 'No se pudo actualizar la contraseña. Use una clave más segura.',
      };
    }

    const { error: updateProfileError } = await admin
      .from('staff_profiles')
      .update({ must_change_password: false })
      .eq('user_id', user.id);

    if (updateProfileError) {
      return {
        success: false,
        error: 'Se cambió la contraseña, pero no se pudo actualizar el estado del perfil.',
      };
    }

    return { success: true };
  } catch {
    return {
      success: false,
      error: 'Error inesperado al cambiar la contraseña.',
    };
  }
}
