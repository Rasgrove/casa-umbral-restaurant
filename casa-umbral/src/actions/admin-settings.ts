'use server';

import 'server-only';

import { revalidatePath } from 'next/cache';
import { z } from 'zod/v4';
import { requireAdmin } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';

export interface SettingsActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface RestaurantSettings {
  id: number;
  minAdvanceMinutes: number;
  maxAdvanceDays: number;
  arrivalToleranceMinutes: number;
  changeCutoffMinutes: number;
  manualConfirmOver: number;
  maxPartyOnline: number;
  restaurantName: string;
  restaurantPhone: string | null;
  restaurantAddress: string | null;
  restaurantWhatsapp: string | null;
  updatedAt: string;
}

const updateSettingsSchema = z
  .object({
    minAdvanceMinutes: z
      .number()
      .int()
      .min(0, 'La anticipación mínima no puede ser negativa')
      .max(10080, 'La anticipación mínima no puede superar 7 días'),
    maxAdvanceDays: z
      .number()
      .int()
      .min(1, 'La anticipación máxima debe ser al menos 1 día')
      .max(365, 'La anticipación máxima no puede superar 365 días'),
    arrivalToleranceMinutes: z
      .number()
      .int()
      .min(0, 'La tolerancia no puede ser negativa')
      .max(120, 'La tolerancia máxima es 120 minutos'),
    changeCutoffMinutes: z
      .number()
      .int()
      .min(0, 'El límite para cambios no puede ser negativo')
      .max(10080, 'El límite para cambios no puede superar 7 días'),
    manualConfirmOver: z
      .number()
      .int()
      .min(1, 'El umbral de revisión manual debe ser al menos 1')
      .max(20, 'El umbral de revisión manual no puede superar 20'),
    maxPartyOnline: z
      .number()
      .int()
      .min(1, 'El máximo online debe ser al menos 1 persona')
      .max(20, 'El máximo online no puede superar 20 personas'),
    restaurantName: z
      .string()
      .min(2, 'El nombre del restaurante es requerido')
      .max(100),
    restaurantPhone: z.string().max(40).nullable().optional(),
    restaurantAddress: z.string().max(200).nullable().optional(),
    restaurantWhatsapp: z.string().max(40).nullable().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.manualConfirmOver > val.maxPartyOnline) {
      ctx.addIssue({
        code: 'custom',
        message:
          'El umbral de confirmación manual no puede ser mayor al máximo de personas online.',
      });
    }
  });

/**
 * Obtiene la configuración operativa del restaurante (solo Administrador general).
 */
export async function getSettings(): Promise<SettingsActionResult<RestaurantSettings>> {
  await requireAdmin();

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from('settings')
      .select(
        'id, min_advance_minutes, max_advance_days, arrival_tolerance_minutes, change_cutoff_minutes, manual_confirm_over, max_party_online, restaurant_name, restaurant_phone, restaurant_address, restaurant_whatsapp, updated_at'
      )
      .eq('id', 1)
      .single();

    if (error || !data) {
      return { success: false, error: 'No se pudo cargar la configuración.' };
    }

    return {
      success: true,
      data: {
        id: data.id,
        minAdvanceMinutes: data.min_advance_minutes,
        maxAdvanceDays: data.max_advance_days,
        arrivalToleranceMinutes: data.arrival_tolerance_minutes,
        changeCutoffMinutes: data.change_cutoff_minutes,
        manualConfirmOver: data.manual_confirm_over,
        maxPartyOnline: data.max_party_online,
        restaurantName: data.restaurant_name,
        restaurantPhone: data.restaurant_phone,
        restaurantAddress: data.restaurant_address,
        restaurantWhatsapp: data.restaurant_whatsapp,
        updatedAt: data.updated_at,
      },
    };
  } catch {
    return { success: false, error: 'No se pudo cargar la configuración.' };
  }
}

/**
 * Actualiza los parámetros operativos del restaurante (solo Administrador general).
 */
export async function updateSettings(data: {
  minAdvanceMinutes: number;
  maxAdvanceDays: number;
  arrivalToleranceMinutes: number;
  changeCutoffMinutes: number;
  manualConfirmOver: number;
  maxPartyOnline: number;
  restaurantName: string;
  restaurantPhone?: string | null;
  restaurantAddress?: string | null;
  restaurantWhatsapp?: string | null;
}): Promise<SettingsActionResult<RestaurantSettings>> {
  await requireAdmin();

  const parsed = updateSettingsSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Parámetros de configuración inválidos.',
    };
  }

  try {
    const admin = createAdminClient();
    const { data: updated, error } = await admin
      .from('settings')
      .update({
        min_advance_minutes: parsed.data.minAdvanceMinutes,
        max_advance_days: parsed.data.maxAdvanceDays,
        arrival_tolerance_minutes: parsed.data.arrivalToleranceMinutes,
        change_cutoff_minutes: parsed.data.changeCutoffMinutes,
        manual_confirm_over: parsed.data.manualConfirmOver,
        max_party_online: parsed.data.maxPartyOnline,
        restaurant_name: parsed.data.restaurantName.trim(),
        restaurant_phone: parsed.data.restaurantPhone?.trim() || null,
        restaurant_address: parsed.data.restaurantAddress?.trim() || null,
        restaurant_whatsapp: parsed.data.restaurantWhatsapp?.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1)
      .select(
        'id, min_advance_minutes, max_advance_days, arrival_tolerance_minutes, change_cutoff_minutes, manual_confirm_over, max_party_online, restaurant_name, restaurant_phone, restaurant_address, restaurant_whatsapp, updated_at'
      )
      .single();

    if (error || !updated) {
      return { success: false, error: 'No se pudo guardar la configuración.' };
    }

    revalidatePath('/admin/configuracion');
    revalidatePath('/reservar');
    revalidatePath('/reserva/gestionar');

    return {
      success: true,
      data: {
        id: updated.id,
        minAdvanceMinutes: updated.min_advance_minutes,
        maxAdvanceDays: updated.max_advance_days,
        arrivalToleranceMinutes: updated.arrival_tolerance_minutes,
        changeCutoffMinutes: updated.change_cutoff_minutes,
        manualConfirmOver: updated.manual_confirm_over,
        maxPartyOnline: updated.max_party_online,
        restaurantName: updated.restaurant_name,
        restaurantPhone: updated.restaurant_phone,
        restaurantAddress: updated.restaurant_address,
        restaurantWhatsapp: updated.restaurant_whatsapp,
        updatedAt: updated.updated_at,
      },
    };
  } catch {
    return { success: false, error: 'No se pudo guardar la configuración.' };
  }
}
