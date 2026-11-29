'use server';

import 'server-only';

import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod/v4';
import { requireAdmin, requireAuth } from '@/lib/auth/guards';
import { createAdminClient } from '@/lib/supabase/admin';
import { dishSchema } from '@/lib/validators/schemas';
import { BIZ_TZ } from '@/lib/time';

export type DishAvailability =
  | 'disponible'
  | 'agotado_hoy'
  | 'no_disponible_temporalmente';

export interface MenuActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface MenuCategoryItem {
  id: number;
  name: string;
  slug: string;
  sortOrder: number;
  isVisible: boolean;
  createdAt: string;
}

export interface DishItem {
  id: number;
  categoryId: number;
  name: string;
  description: string | null;
  priceBs: number;
  photoPath: string | null;
  availability: DishAvailability;
  soldOutOn: string | null;
  isFeatured: boolean;
  isVisible: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

const categorySchema = z.object({
  name: z.string().min(2, 'Nombre requerido').max(80),
  slug: z
    .string()
    .min(2, 'Slug requerido')
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'El slug solo permite minúsculas, números y guiones'),
  sortOrder: z.number().int().min(0).default(0),
  isVisible: z.boolean().default(true),
});

function getTodayLaPaz(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: BIZ_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseBoolField(val: FormDataEntryValue | null, defaultVal: boolean): boolean {
  if (val === null) return defaultVal;
  if (typeof val !== 'string') return defaultVal;
  return val === 'true' || val === '1' || val === 'on';
}

function extractDishPayload(input: FormData | Record<string, unknown>) {
  if (!(input instanceof FormData)) {
    return input;
  }

  const str = (k1: string, k2?: string): string => {
    const v = input.get(k1) ?? (k2 ? input.get(k2) : null);
    return typeof v === 'string' ? v.trim() : '';
  };

  return {
    name: str('name'),
    description: str('description') || undefined,
    priceBs: Number(str('priceBs', 'price_bs')),
    categoryId: Number(str('categoryId', 'category_id')),
    availability: str('availability') || 'disponible',
    isFeatured: parseBoolField(input.get('isFeatured') ?? input.get('is_featured'), false),
    isVisible: parseBoolField(input.get('isVisible') ?? input.get('is_visible'), true),
    sortOrder: Number(str('sortOrder', 'sort_order') || '0'),
  };
}

function hasValidImageMagicBytes(bytes: Uint8Array, mime: string): boolean {
  if (bytes.length < 12) return false;
  if (mime === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mime === 'image/png') {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }
  if (mime === 'image/webp') {
    const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    const webp = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    return riff === 'RIFF' && webp === 'WEBP';
  }
  return false;
}

function revalidateMenuCache() {
  revalidateTag('menu', 'max');
  revalidatePath('/menu');
  revalidatePath('/admin/menu');
  revalidatePath('/');
}

/**
 * Obtiene todas las categorías del menú ordenadas por sort_order.
 */
export async function getCategories(): Promise<MenuActionResult<MenuCategoryItem[]>> {
  await requireAuth();

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from('menu_categories')
      .select('id, name, slug, sort_order, is_visible, created_at')
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true });

    if (error) {
      return { success: false, error: 'Error al cargar las categorías.' };
    }

    const categories: MenuCategoryItem[] = (data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      sortOrder: row.sort_order,
      isVisible: row.is_visible,
      createdAt: row.created_at,
    }));

    return { success: true, data: categories };
  } catch {
    return { success: false, error: 'Error al cargar las categorías.' };
  }
}

/**
 * Crea una nueva categoría del menú.
 */
export async function createCategory(data: {
  name: string;
  slug?: string;
  sortOrder?: number;
  isVisible?: boolean;
}): Promise<MenuActionResult<{ id: number }>> {
  await requireAuth();

  const parsed = categorySchema.safeParse({
    name: data.name?.trim(),
    slug: data.slug?.trim() || slugify(data.name ?? ''),
    sortOrder: data.sortOrder ?? 0,
    isVisible: data.isVisible ?? true,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos de categoría inválidos.',
    };
  }

  try {
    const admin = createAdminClient();
    const { data: created, error } = await admin
      .from('menu_categories')
      .insert({
        name: parsed.data.name,
        slug: parsed.data.slug,
        sort_order: parsed.data.sortOrder,
        is_visible: parsed.data.isVisible,
      })
      .select('id')
      .single();

    if (error || !created) {
      if (error?.code === '23505') {
        return { success: false, error: 'Ya existe una categoría con ese slug.' };
      }
      return { success: false, error: 'No se pudo crear la categoría.' };
    }

    revalidateMenuCache();
    return { success: true, data: { id: created.id } };
  } catch {
    return { success: false, error: 'No se pudo crear la categoría.' };
  }
}

/**
 * Actualiza una categoría existente del menú.
 */
export async function updateCategory(
  id: number,
  data: {
    name: string;
    slug?: string;
    sortOrder?: number;
    isVisible?: boolean;
  }
): Promise<MenuActionResult> {
  await requireAuth();

  const parsedId = z.number().int().positive().safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: 'ID de categoría inválido.' };
  }

  const parsed = categorySchema.safeParse({
    name: data.name?.trim(),
    slug: data.slug?.trim() || slugify(data.name ?? ''),
    sortOrder: data.sortOrder ?? 0,
    isVisible: data.isVisible ?? true,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos de categoría inválidos.',
    };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from('menu_categories')
      .update({
        name: parsed.data.name,
        slug: parsed.data.slug,
        sort_order: parsed.data.sortOrder,
        is_visible: parsed.data.isVisible,
      })
      .eq('id', parsedId.data);

    if (error) {
      if (error.code === '23505') {
        return { success: false, error: 'Ya existe una categoría con ese slug.' };
      }
      return { success: false, error: 'No se pudo actualizar la categoría.' };
    }

    revalidateMenuCache();
    return { success: true };
  } catch {
    return { success: false, error: 'No se pudo actualizar la categoría.' };
  }
}

/**
 * Elimina una categoría del menú (solo Administrador general).
 */
export async function deleteCategory(id: number): Promise<MenuActionResult> {
  await requireAdmin();

  const parsedId = z.number().int().positive().safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: 'ID de categoría inválido.' };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from('menu_categories')
      .delete()
      .eq('id', parsedId.data);

    if (error) {
      if (error.code === '23503') {
        return {
          success: false,
          error: 'No se puede eliminar una categoría que tiene platos asociados.',
        };
      }
      return { success: false, error: 'No se pudo eliminar la categoría.' };
    }

    revalidateMenuCache();
    return { success: true };
  } catch {
    return { success: false, error: 'No se pudo eliminar la categoría.' };
  }
}

/**
 * Lista los platos del menú (opcionalmente filtrados por categoría).
 * Restablece automáticamente "agotado_hoy" si sold_out_on < hoy (hora La Paz).
 */
export async function getDishes(
  categoryId?: number
): Promise<MenuActionResult<DishItem[]>> {
  await requireAuth();

  if (categoryId !== undefined) {
    const parsedCat = z.number().int().positive().safeParse(categoryId);
    if (!parsedCat.success) {
      return { success: false, error: 'ID de categoría inválido.' };
    }
  }

  try {
    const admin = createAdminClient();
    let query = admin
      .from('dishes')
      .select(
        'id, category_id, name, description, price_bs, photo_path, availability, sold_out_on, is_featured, is_visible, sort_order, created_at, updated_at'
      )
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true });

    if (categoryId !== undefined) {
      query = query.eq('category_id', categoryId);
    }

    const { data, error } = await query;
    if (error) {
      return { success: false, error: 'Error al cargar los platos.' };
    }

    const today = getTodayLaPaz();
    const dishes: DishItem[] = (data ?? []).map((row) => {
      const rawAvailability = row.availability as DishAvailability;
      const isExpiredSoldOut =
        rawAvailability === 'agotado_hoy' &&
        row.sold_out_on !== null &&
        row.sold_out_on < today;

      return {
        id: row.id,
        categoryId: row.category_id,
        name: row.name,
        description: row.description,
        priceBs: Number(row.price_bs),
        photoPath: row.photo_path,
        availability: isExpiredSoldOut ? 'disponible' : rawAvailability,
        soldOutOn: isExpiredSoldOut ? null : row.sold_out_on,
        isFeatured: row.is_featured,
        isVisible: row.is_visible,
        sortOrder: row.sort_order,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    });

    return { success: true, data: dishes };
  } catch {
    return { success: false, error: 'Error al cargar los platos.' };
  }
}

/**
 * Crea un nuevo plato en el menú.
 */
export async function createDish(
  formData: FormData | Record<string, unknown>
): Promise<MenuActionResult<{ id: number }>> {
  await requireAuth();

  const payload = extractDishPayload(formData);
  const parsed = dishSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos del plato inválidos.',
    };
  }

  try {
    const admin = createAdminClient();
    const soldOutOn =
      parsed.data.availability === 'agotado_hoy' ? getTodayLaPaz() : null;

    const { data, error } = await admin
      .from('dishes')
      .insert({
        name: parsed.data.name.trim(),
        description: parsed.data.description?.trim() || null,
        price_bs: parsed.data.priceBs,
        category_id: parsed.data.categoryId,
        availability: parsed.data.availability,
        sold_out_on: soldOutOn,
        is_featured: parsed.data.isFeatured,
        is_visible: parsed.data.isVisible,
        sort_order: parsed.data.sortOrder,
      })
      .select('id')
      .single();

    if (error || !data) {
      return { success: false, error: 'No se pudo crear el plato.' };
    }

    revalidateMenuCache();
    return { success: true, data: { id: data.id } };
  } catch {
    return { success: false, error: 'No se pudo crear el plato.' };
  }
}

/**
 * Actualiza un plato existente del menú.
 */
export async function updateDish(
  id: number,
  formData: FormData | Record<string, unknown>
): Promise<MenuActionResult> {
  await requireAuth();

  const parsedId = z.number().int().positive().safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: 'ID de plato inválido.' };
  }

  const payload = extractDishPayload(formData);
  const parsed = dishSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos del plato inválidos.',
    };
  }

  try {
    const admin = createAdminClient();
    const soldOutOn =
      parsed.data.availability === 'agotado_hoy' ? getTodayLaPaz() : null;

    const { error } = await admin
      .from('dishes')
      .update({
        name: parsed.data.name.trim(),
        description: parsed.data.description?.trim() || null,
        price_bs: parsed.data.priceBs,
        category_id: parsed.data.categoryId,
        availability: parsed.data.availability,
        sold_out_on: soldOutOn,
        is_featured: parsed.data.isFeatured,
        is_visible: parsed.data.isVisible,
        sort_order: parsed.data.sortOrder,
        updated_at: new Date().toISOString(),
      })
      .eq('id', parsedId.data);

    if (error) {
      return { success: false, error: 'No se pudo actualizar el plato.' };
    }

    revalidateMenuCache();
    return { success: true };
  } catch {
    return { success: false, error: 'No se pudo actualizar el plato.' };
  }
}

/**
 * Alterna la visibilidad pública de un plato.
 */
export async function toggleDishVisibility(
  id: number
): Promise<MenuActionResult<{ isVisible: boolean }>> {
  await requireAuth();

  const parsedId = z.number().int().positive().safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: 'ID de plato inválido.' };
  }

  try {
    const admin = createAdminClient();
    const { data: current, error: fetchError } = await admin
      .from('dishes')
      .select('is_visible')
      .eq('id', parsedId.data)
      .maybeSingle();

    if (fetchError || !current) {
      return { success: false, error: 'Plato no encontrado.' };
    }

    const nextVisible = !current.is_visible;
    const { error: updateError } = await admin
      .from('dishes')
      .update({
        is_visible: nextVisible,
        updated_at: new Date().toISOString(),
      })
      .eq('id', parsedId.data);

    if (updateError) {
      return { success: false, error: 'No se pudo cambiar la visibilidad.' };
    }

    revalidateMenuCache();
    return { success: true, data: { isVisible: nextVisible } };
  } catch {
    return { success: false, error: 'No se pudo cambiar la visibilidad.' };
  }
}

/**
 * Cambia la disponibilidad de un plato y registra sold_out_on cuando es agotado_hoy.
 */
export async function updateDishAvailability(
  id: number,
  availability: DishAvailability
): Promise<MenuActionResult> {
  await requireAuth();

  const parsed = z
    .object({
      id: z.number().int().positive(),
      availability: z.enum([
        'disponible',
        'agotado_hoy',
        'no_disponible_temporalmente',
      ]),
    })
    .safeParse({ id, availability });

  if (!parsed.success) {
    return { success: false, error: 'Disponibilidad inválida.' };
  }

  try {
    const admin = createAdminClient();
    const soldOutOn =
      parsed.data.availability === 'agotado_hoy' ? getTodayLaPaz() : null;

    const { error } = await admin
      .from('dishes')
      .update({
        availability: parsed.data.availability,
        sold_out_on: soldOutOn,
        updated_at: new Date().toISOString(),
      })
      .eq('id', parsed.data.id);

    if (error) {
      return {
        success: false,
        error: 'No se pudo actualizar la disponibilidad del plato.',
      };
    }

    revalidateMenuCache();
    return { success: true };
  } catch {
    return {
      success: false,
      error: 'No se pudo actualizar la disponibilidad del plato.',
    };
  }
}

/**
 * Elimina un plato del menú (solo Administrador general).
 */
export async function deleteDish(id: number): Promise<MenuActionResult> {
  await requireAdmin();

  const parsedId = z.number().int().positive().safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: 'ID de plato inválido.' };
  }

  try {
    const admin = createAdminClient();
    const { data: existing } = await admin
      .from('dishes')
      .select('photo_path')
      .eq('id', parsedId.data)
      .maybeSingle();

    const { error } = await admin
      .from('dishes')
      .delete()
      .eq('id', parsedId.data);

    if (error) {
      return { success: false, error: 'No se pudo eliminar el plato.' };
    }

    if (existing?.photo_path) {
      await admin.storage.from('dish-photos').remove([existing.photo_path]);
    }

    revalidateMenuCache();
    return { success: true };
  } catch {
    return { success: false, error: 'No se pudo eliminar el plato.' };
  }
}

/**
 * Sube una foto de plato al bucket dish-photos (MIME imagen válido, máx 5MB).
 */
export async function uploadDishPhoto(
  dishId: number,
  formData: FormData
): Promise<MenuActionResult<{ photoPath: string; publicUrl: string }>> {
  await requireAuth();

  const parsedId = z.number().int().positive().safeParse(dishId);
  if (!parsedId.success) {
    return { success: false, error: 'ID de plato inválido.' };
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return { success: false, error: 'Debe adjuntar un archivo de imagen.' };
  }

  const ext = ALLOWED_MIME_TYPES.get(file.type);
  if (!ext) {
    return {
      success: false,
      error: 'Formato no permitido. Use JPG, PNG o WebP.',
    };
  }

  if (file.size <= 0 || file.size > MAX_PHOTO_BYTES) {
    return {
      success: false,
      error: 'La imagen no debe superar los 5 MB.',
    };
  }

  try {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    if (!hasValidImageMagicBytes(bytes, file.type)) {
      return {
        success: false,
        error: 'El contenido del archivo no corresponde a una imagen válida.',
      };
    }

    const admin = createAdminClient();
    const { data: dish, error: dishError } = await admin
      .from('dishes')
      .select('id, photo_path')
      .eq('id', parsedId.data)
      .maybeSingle();

    if (dishError || !dish) {
      return { success: false, error: 'Plato no encontrado.' };
    }

    const storagePath = `dishes/${parsedId.data}/${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await admin.storage
      .from('dish-photos')
      .upload(storagePath, bytes, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return { success: false, error: 'No se pudo subir la imagen.' };
    }

    const { error: updateError } = await admin
      .from('dishes')
      .update({
        photo_path: storagePath,
        updated_at: new Date().toISOString(),
      })
      .eq('id', parsedId.data);

    if (updateError) {
      await admin.storage.from('dish-photos').remove([storagePath]);
      return { success: false, error: 'No se pudo guardar la ruta de la foto.' };
    }

    if (dish.photo_path) {
      await admin.storage.from('dish-photos').remove([dish.photo_path]);
    }

    const {
      data: { publicUrl },
    } = admin.storage.from('dish-photos').getPublicUrl(storagePath);

    revalidateMenuCache();
    return {
      success: true,
      data: { photoPath: storagePath, publicUrl },
    };
  } catch {
    return { success: false, error: 'Error inesperado al subir la imagen.' };
  }
}

/**
 * Reordena las categorías del menú asignando sort_order consecutivo.
 */
export async function reorderCategories(
  orderedIds: number[]
): Promise<MenuActionResult> {
  await requireAuth();

  const parsed = z.array(z.number().int().positive()).min(1).safeParse(orderedIds);
  if (!parsed.success) {
    return { success: false, error: 'Orden de categorías inválido.' };
  }

  try {
    const admin = createAdminClient();
    await Promise.all(
      parsed.data.map((id, index) =>
        admin
          .from('menu_categories')
          .update({ sort_order: index + 1 })
          .eq('id', id)
      )
    );

    revalidateMenuCache();
    return { success: true };
  } catch {
    return { success: false, error: 'No se pudo guardar el orden de categorías.' };
  }
}

/**
 * Alterna si un plato aparece destacado.
 */
export async function toggleDishFeatured(
  id: number
): Promise<MenuActionResult<{ isFeatured: boolean }>> {
  await requireAuth();

  const parsedId = z.number().int().positive().safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: 'ID de plato inválido.' };
  }

  try {
    const admin = createAdminClient();
    const { data: current, error: fetchError } = await admin
      .from('dishes')
      .select('is_featured')
      .eq('id', parsedId.data)
      .maybeSingle();

    if (fetchError || !current) {
      return { success: false, error: 'Plato no encontrado.' };
    }

    const nextFeatured = !current.is_featured;
    const { error: updateError } = await admin
      .from('dishes')
      .update({
        is_featured: nextFeatured,
        updated_at: new Date().toISOString(),
      })
      .eq('id', parsedId.data);

    if (updateError) {
      return { success: false, error: 'No se pudo cambiar el estado destacado.' };
    }

    revalidateMenuCache();
    return { success: true, data: { isFeatured: nextFeatured } };
  } catch {
    return { success: false, error: 'No se pudo cambiar el estado destacado.' };
  }
}
