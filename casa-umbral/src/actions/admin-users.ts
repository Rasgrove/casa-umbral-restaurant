'use server';

import 'server-only';

import { randomBytes } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { z } from 'zod/v4';
import { requireAdmin, type StaffRole } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';

export interface StaffActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface StaffUserItem {
  userId: string;
  email: string;
  fullName: string;
  role: StaffRole;
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt: string;
  lastSignInAt: string | null;
}

const createStaffSchema = z.object({
  email: z.string().email('Correo electrónico inválido'),
  fullName: z.string().min(2, 'Nombre completo requerido').max(100),
  role: z.enum(['admin_general', 'admin_menu_reservas']),
});

const roleUpdateSchema = z.object({
  userId: z.string().uuid('ID de usuario inválido'),
  role: z.enum(['admin_general', 'admin_menu_reservas']),
});

const userIdSchema = z.string().uuid('ID de usuario inválido');

function generateTemporaryPassword(length = 14): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%*_-';
  const all = upper + lower + digits + symbols;

  const bytes = randomBytes(length);
  const chars: string[] = [
    upper[bytes[0] % upper.length],
    lower[bytes[1] % lower.length],
    digits[bytes[2] % digits.length],
    symbols[bytes[3] % symbols.length],
  ];

  for (let i = 4; i < length; i++) {
    chars.push(all[bytes[i] % all.length]);
  }

  // Mezcla Fisher-Yates con entropía criptográfica
  const shuffleBytes = randomBytes(chars.length);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = shuffleBytes[i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

async function countActiveGeneralAdmins(
  admin: ReturnType<typeof createAdminClient>
): Promise<number> {
  const { count } = await admin
    .from('staff_profiles')
    .select('user_id', { count: 'exact', head: true })
    .eq('role', 'admin_general')
    .eq('is_active', true);

  return count ?? 0;
}

/**
 * Lista todos los usuarios del personal con su rol y estado (solo Administrador general).
 */
export async function getStaffUsers(): Promise<StaffActionResult<StaffUserItem[]>> {
  await requireAdmin();

  try {
    const admin = createAdminClient();
    const [{ data: profiles, error: profilesError }, { data: authData, error: authError }] =
      await Promise.all([
        admin
          .from('staff_profiles')
          .select('user_id, full_name, role, is_active, must_change_password, created_at')
          .order('created_at', { ascending: true }),
        admin.auth.admin.listUsers({ page: 1, perPage: 200 }),
      ]);

    if (profilesError || authError) {
      return { success: false, error: 'Error al cargar los usuarios del personal.' };
    }

    const authMap = new Map(
      (authData?.users ?? []).map((u) => [
        u.id,
        {
          email: u.email ?? '',
          lastSignInAt: u.last_sign_in_at ?? null,
        },
      ])
    );

    const staff: StaffUserItem[] = (profiles ?? []).map((p) => {
      const authUser = authMap.get(p.user_id);
      return {
        userId: p.user_id,
        email: authUser?.email ?? '',
        fullName: p.full_name,
        role: p.role as StaffRole,
        isActive: p.is_active,
        mustChangePassword: p.must_change_password,
        createdAt: p.created_at,
        lastSignInAt: authUser?.lastSignInAt ?? null,
      };
    });

    return { success: true, data: staff };
  } catch {
    return { success: false, error: 'Error al cargar los usuarios del personal.' };
  }
}

/**
 * Crea un nuevo usuario de staff con contraseña temporal (solo Administrador general).
 */
export async function createStaffUser(data: {
  email: string;
  fullName: string;
  role: StaffRole;
}): Promise<StaffActionResult<{ userId: string; tempPassword: string }>> {
  await requireAdmin();

  const parsed = createStaffSchema.safeParse({
    email: data.email?.trim().toLowerCase(),
    fullName: data.fullName?.trim(),
    role: data.role,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos del usuario inválidos.',
    };
  }

  const tempPassword = generateTemporaryPassword();

  try {
    const admin = createAdminClient();
    const { data: authResult, error: createError } =
      await admin.auth.admin.createUser({
        email: parsed.data.email,
        password: tempPassword,
        email_confirm: true,
      });

    if (createError || !authResult.user) {
      const isDuplicate =
        createError?.message?.toLowerCase().includes('already') ||
        createError?.status === 422;
      return {
        success: false,
        error: isDuplicate
          ? 'Ya existe una cuenta registrada con ese correo electrónico.'
          : 'No se pudo crear el usuario.',
      };
    }

    const { error: profileError } = await admin.from('staff_profiles').insert({
      user_id: authResult.user.id,
      full_name: parsed.data.fullName,
      role: parsed.data.role,
      is_active: true,
      must_change_password: true,
    });

    if (profileError) {
      await admin.auth.admin.deleteUser(authResult.user.id);
      return {
        success: false,
        error: 'No se pudo crear el perfil del personal.',
      };
    }

    revalidatePath('/admin/usuarios');
    return {
      success: true,
      data: {
        userId: authResult.user.id,
        tempPassword,
      },
    };
  } catch {
    return { success: false, error: 'Error inesperado al crear el usuario.' };
  }
}

/**
 * Actualiza el rol de un usuario del personal (solo Administrador general).
 */
export async function updateStaffRole(
  userId: string,
  role: StaffRole
): Promise<StaffActionResult> {
  await requireAdmin();

  const parsed = roleUpdateSchema.safeParse({ userId, role });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos inválidos.',
    };
  }

  try {
    const admin = createAdminClient();
    const { data: target, error: fetchError } = await admin
      .from('staff_profiles')
      .select('user_id, role, is_active')
      .eq('user_id', parsed.data.userId)
      .maybeSingle();

    if (fetchError || !target) {
      return { success: false, error: 'Usuario no encontrado.' };
    }

    if (
      target.role === 'admin_general' &&
      target.is_active &&
      parsed.data.role !== 'admin_general'
    ) {
      const activeAdmins = await countActiveGeneralAdmins(admin);
      if (activeAdmins <= 1) {
        return {
          success: false,
          error: 'Debe quedar al menos un Administrador general activo.',
        };
      }
    }

    const { error: updateError } = await admin
      .from('staff_profiles')
      .update({ role: parsed.data.role })
      .eq('user_id', parsed.data.userId);

    if (updateError) {
      return { success: false, error: 'No se pudo actualizar el rol.' };
    }

    revalidatePath('/admin/usuarios');
    return { success: true };
  } catch {
    return { success: false, error: 'No se pudo actualizar el rol.' };
  }
}

/**
 * Activa o desactiva un usuario del personal (no permite desactivarse a sí mismo ni al último admin_general).
 */
export async function toggleStaffActive(
  userId: string
): Promise<StaffActionResult<{ isActive: boolean }>> {
  const currentAdmin = await requireAdmin();

  const parsedId = userIdSchema.safeParse(userId);
  if (!parsedId.success) {
    return { success: false, error: 'ID de usuario inválido.' };
  }

  if (parsedId.data === currentAdmin.user_id) {
    return {
      success: false,
      error: 'No puedes desactivar tu propia cuenta.',
    };
  }

  try {
    const admin = createAdminClient();
    const { data: target, error: fetchError } = await admin
      .from('staff_profiles')
      .select('user_id, role, is_active')
      .eq('user_id', parsedId.data)
      .maybeSingle();

    if (fetchError || !target) {
      return { success: false, error: 'Usuario no encontrado.' };
    }

    const nextActive = !target.is_active;

    if (!nextActive && target.role === 'admin_general') {
      const activeAdmins = await countActiveGeneralAdmins(admin);
      if (activeAdmins <= 1) {
        return {
          success: false,
          error: 'No se puede desactivar al último Administrador general activo.',
        };
      }
    }

    const { error: updateError } = await admin
      .from('staff_profiles')
      .update({ is_active: nextActive })
      .eq('user_id', parsedId.data);

    if (updateError) {
      return { success: false, error: 'No se pudo actualizar el estado del usuario.' };
    }

    await admin.auth.admin.updateUserById(parsedId.data, {
      ban_duration: nextActive ? 'none' : '876000h',
    });

    revalidatePath('/admin/usuarios');
    return { success: true, data: { isActive: nextActive } };
  } catch {
    return { success: false, error: 'No se pudo actualizar el estado del usuario.' };
  }
}

/**
 * Genera una nueva contraseña temporal para un usuario del personal (solo Administrador general).
 */
export async function resetStaffPassword(
  userId: string
): Promise<StaffActionResult<{ tempPassword: string }>> {
  await requireAdmin();

  const parsedId = userIdSchema.safeParse(userId);
  if (!parsedId.success) {
    return { success: false, error: 'ID de usuario inválido.' };
  }

  const tempPassword = generateTemporaryPassword();

  try {
    const admin = createAdminClient();
    const { data: target, error: fetchError } = await admin
      .from('staff_profiles')
      .select('user_id')
      .eq('user_id', parsedId.data)
      .maybeSingle();

    if (fetchError || !target) {
      return { success: false, error: 'Usuario no encontrado.' };
    }

    const { error: authError } = await admin.auth.admin.updateUserById(
      parsedId.data,
      { password: tempPassword }
    );

    if (authError) {
      return { success: false, error: 'No se pudo restablecer la contraseña.' };
    }

    const { error: profileError } = await admin
      .from('staff_profiles')
      .update({ must_change_password: true })
      .eq('user_id', parsedId.data);

    if (profileError) {
      return {
        success: false,
        error: 'Se cambió la contraseña, pero no se pudo marcar el cambio obligatorio.',
      };
    }

    revalidatePath('/admin/usuarios');
    return { success: true, data: { tempPassword } };
  } catch {
    return { success: false, error: 'No se pudo restablecer la contraseña.' };
  }
}
