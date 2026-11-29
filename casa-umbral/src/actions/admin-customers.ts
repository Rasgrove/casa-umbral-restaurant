'use server';

import 'server-only';

import { revalidatePath } from 'next/cache';
import { z } from 'zod/v4';
import { requireAdmin } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import { normalizePhone } from '@/lib/phone';

export interface CustomerActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface CustomerItem {
  id: number;
  name: string;
  phoneE164: string;
  email: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CustomerReservationHistoryItem {
  id: number;
  code: string;
  partySize: number;
  service: 'almuerzo' | 'cena';
  startsAt: string;
  status: string;
  channel: string;
}

export interface CustomerDetail extends CustomerItem {
  reservations: CustomerReservationHistoryItem[];
}

const customerSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
  phone: z
    .string()
    .min(8, 'El celular debe tener al menos 8 dígitos')
    .transform((val) => normalizePhone(val))
    .refine((val): val is string => val !== null, {
      message: 'Número de celular inválido',
    }),
  email: z.string().email('Correo electrónico inválido').optional().or(z.literal('')),
});

function sanitizePostgrestSearch(term: string): string {
  return term.replace(/[,()\\*%_]/g, '').trim();
}

/**
 * Lista clientes registrados con búsqueda opcional por nombre, celular o correo (solo Administrador general).
 */
export async function getCustomers(
  search?: string
): Promise<CustomerActionResult<CustomerItem[]>> {
  await requireAdmin();

  if (search !== undefined && search.length > 100) {
    return { success: false, error: 'Término de búsqueda demasiado largo.' };
  }

  try {
    const admin = createAdminClient();
    let query = admin
      .from('customers')
      .select('id, name, phone_e164, email, is_active, created_at')
      .order('created_at', { ascending: false });

    if (search) {
      const clean = sanitizePostgrestSearch(search);
      if (clean.length > 0) {
        query = query.or(
          `name.ilike.%${clean}%,phone_e164.ilike.%${clean}%,email.ilike.%${clean}%`
        );
      }
    }

    const { data, error } = await query;
    if (error) {
      return { success: false, error: 'Error al cargar los clientes.' };
    }

    const customers: CustomerItem[] = (data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      phoneE164: row.phone_e164,
      email: row.email,
      isActive: row.is_active,
      createdAt: row.created_at,
    }));

    return { success: true, data: customers };
  } catch {
    return { success: false, error: 'Error al cargar los clientes.' };
  }
}

/**
 * Obtiene un cliente por ID junto con su historial de reservas (solo Administrador general).
 */
export async function getCustomerById(
  id: number
): Promise<CustomerActionResult<CustomerDetail>> {
  await requireAdmin();

  const parsedId = z.number().int().positive().safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: 'ID de cliente inválido.' };
  }

  try {
    const admin = createAdminClient();
    const [{ data: customer, error: custError }, { data: reservations, error: resError }] =
      await Promise.all([
        admin
          .from('customers')
          .select('id, name, phone_e164, email, is_active, created_at')
          .eq('id', parsedId.data)
          .maybeSingle(),
        admin
          .from('reservations')
          .select('id, code, party_size, service, starts_at, status, channel')
          .eq('customer_id', parsedId.data)
          .order('starts_at', { ascending: false }),
      ]);

    if (custError || !customer) {
      return { success: false, error: 'Cliente no encontrado.' };
    }

    if (resError) {
      return { success: false, error: 'Error al cargar el historial del cliente.' };
    }

    return {
      success: true,
      data: {
        id: customer.id,
        name: customer.name,
        phoneE164: customer.phone_e164,
        email: customer.email,
        isActive: customer.is_active,
        createdAt: customer.created_at,
        reservations: (reservations ?? []).map((r) => ({
          id: r.id,
          code: r.code,
          partySize: r.party_size,
          service: r.service as 'almuerzo' | 'cena',
          startsAt: r.starts_at,
          status: r.status,
          channel: r.channel,
        })),
      },
    };
  } catch {
    return { success: false, error: 'Error al obtener el cliente.' };
  }
}

/**
 * Crea un cliente manualmente (solo Administrador general).
 */
export async function createCustomer(data: {
  name: string;
  phone: string;
  email?: string;
}): Promise<CustomerActionResult<{ id: number }>> {
  await requireAdmin();

  const parsed = customerSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos del cliente inválidos.',
    };
  }

  try {
    const admin = createAdminClient();
    const { data: created, error } = await admin
      .from('customers')
      .insert({
        name: parsed.data.name.trim(),
        phone_e164: parsed.data.phone,
        email: parsed.data.email?.trim() || null,
      })
      .select('id')
      .single();

    if (error || !created) {
      if (error?.code === '23505') {
        return {
          success: false,
          error: 'Ya existe un cliente registrado con ese número de celular.',
        };
      }
      return { success: false, error: 'No se pudo crear el cliente.' };
    }

    revalidatePath('/admin/clientes');
    return { success: true, data: { id: created.id } };
  } catch {
    return { success: false, error: 'No se pudo crear el cliente.' };
  }
}

/**
 * Actualiza los datos de un cliente existente (solo Administrador general).
 */
export async function updateCustomer(
  id: number,
  data: {
    name: string;
    phone: string;
    email?: string;
  }
): Promise<CustomerActionResult> {
  await requireAdmin();

  const parsedId = z.number().int().positive().safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: 'ID de cliente inválido.' };
  }

  const parsed = customerSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos del cliente inválidos.',
    };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from('customers')
      .update({
        name: parsed.data.name.trim(),
        phone_e164: parsed.data.phone,
        email: parsed.data.email?.trim() || null,
      })
      .eq('id', parsedId.data);

    if (error) {
      if (error.code === '23505') {
        return {
          success: false,
          error: 'Ya existe otro cliente con ese número de celular.',
        };
      }
      return { success: false, error: 'No se pudo actualizar el cliente.' };
    }

    revalidatePath('/admin/clientes');
    return { success: true };
  } catch {
    return { success: false, error: 'No se pudo actualizar el cliente.' };
  }
}

/**
 * Activa o desactiva la ficha de un cliente (solo Administrador general).
 */
export async function toggleCustomerActive(
  id: number
): Promise<CustomerActionResult<{ isActive: boolean }>> {
  await requireAdmin();

  const parsedId = z.number().int().positive().safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: 'ID de cliente inválido.' };
  }

  try {
    const admin = createAdminClient();
    const { data: current, error: fetchError } = await admin
      .from('customers')
      .select('is_active')
      .eq('id', parsedId.data)
      .maybeSingle();

    if (fetchError || !current) {
      return { success: false, error: 'Cliente no encontrado.' };
    }

    const nextActive = !current.is_active;
    const { error: updateError } = await admin
      .from('customers')
      .update({ is_active: nextActive })
      .eq('id', parsedId.data);

    if (updateError) {
      return { success: false, error: 'No se pudo cambiar el estado del cliente.' };
    }

    revalidatePath('/admin/clientes');
    return { success: true, data: { isActive: nextActive } };
  } catch {
    return { success: false, error: 'No se pudo cambiar el estado del cliente.' };
  }
}

/**
 * Elimina un cliente y desvincula sus reservas dejando customer_id en null (solo Administrador general).
 */
export async function deleteCustomer(id: number): Promise<CustomerActionResult> {
  await requireAdmin();

  const parsedId = z.number().int().positive().safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: 'ID de cliente inválido.' };
  }

  try {
    const admin = createAdminClient();

    const { error: unlinkError } = await admin
      .from('reservations')
      .update({ customer_id: null })
      .eq('customer_id', parsedId.data);

    if (unlinkError) {
      return {
        success: false,
        error: 'No se pudieron desvincular las reservas del cliente.',
      };
    }

    const { error: deleteError } = await admin
      .from('customers')
      .delete()
      .eq('id', parsedId.data);

    if (deleteError) {
      return { success: false, error: 'No se pudo eliminar el cliente.' };
    }

    revalidatePath('/admin/clientes');
    revalidatePath('/admin/reservas');
    return { success: true };
  } catch {
    return { success: false, error: 'No se pudo eliminar el cliente.' };
  }
}
