import 'server-only';

import { unstable_cache } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import { BIZ_TZ } from '@/lib/time';
import type { PublicMenuCategory } from '@/components/landing/MenuSection';
import type { PublicDish } from '@/components/landing/DishCard';
import type { DishAvailability } from '@/actions/admin-menu';

function getTodayLaPaz(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: BIZ_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/**
 * Datos DEMO de respaldo basados exactamente en supabase/seed.sql
 * cuando aún no se han configurado variables de entorno de Supabase.
 */
const DEMO_CATEGORIES: PublicMenuCategory[] = [
  {
    id: 1,
    name: 'Entradas',
    slug: 'entradas',
    dishes: [
      {
        id: 1,
        categoryId: 1,
        name: 'Empanadas de charque',
        description: 'Masa crocante rellena de charque desmenuzado con ají de locoto y huevo',
        priceBs: 48,
        photoPath: null,
        availability: 'disponible',
        isFeatured: false,
      },
      {
        id: 2,
        categoryId: 1,
        name: 'Carpaccio de trucha',
        description: 'Láminas finas de trucha del Titicaca con alcaparras, rúcula y aceite de oliva',
        priceBs: 62,
        photoPath: null,
        availability: 'disponible',
        isFeatured: true,
      },
      {
        id: 3,
        categoryId: 1,
        name: 'Humitas al plato',
        description: 'Tamales de choclo fresco con queso de cabra y salsa de ají amarillo',
        priceBs: 45,
        photoPath: null,
        availability: 'disponible',
        isFeatured: false,
      },
      {
        id: 4,
        categoryId: 1,
        name: 'Tabla de quesos bolivianos',
        description: 'Selección de quesos artesanales con miel de altura y tostadas de quinua',
        priceBs: 72,
        photoPath: null,
        availability: 'disponible',
        isFeatured: false,
      },
    ],
  },
  {
    id: 2,
    name: 'Platos principales',
    slug: 'platos-principales',
    dishes: [
      {
        id: 5,
        categoryId: 2,
        name: 'Lomo de llama a la parrilla',
        description: 'Corte premium de llama con puré de camote, vegetales de estación y reducción de vino tinto',
        priceBs: 128,
        photoPath: null,
        availability: 'disponible',
        isFeatured: true,
      },
      {
        id: 6,
        categoryId: 2,
        name: 'Trucha a la plancha',
        description: 'Filete de trucha del lago con papas andinas, ensalada fresca y salsa de hierbas',
        priceBs: 98,
        photoPath: null,
        availability: 'disponible',
        isFeatured: true,
      },
      {
        id: 7,
        categoryId: 2,
        name: 'Costillas de cordero',
        description: 'Costillas glaseadas con miel de caña y ají, acompañadas de chuño phuti',
        priceBs: 115,
        photoPath: null,
        availability: 'disponible',
        isFeatured: false,
      },
      {
        id: 8,
        categoryId: 2,
        name: 'Pechuga de pato confitada',
        description: 'Pato confitado con quinua crocante, salsa de tumbo y vegetales asados',
        priceBs: 118,
        photoPath: null,
        availability: 'disponible',
        isFeatured: false,
      },
    ],
  },
  {
    id: 3,
    name: 'Pastas y risottos',
    slug: 'pastas-y-risottos',
    dishes: [
      {
        id: 9,
        categoryId: 3,
        name: 'Risotto de quinua',
        description: 'Quinua real cocinada al estilo risotto con hongos silvestres y queso parmesano',
        priceBs: 88,
        photoPath: null,
        availability: 'disponible',
        isFeatured: true,
      },
      {
        id: 10,
        categoryId: 3,
        name: 'Fettuccine con lomo',
        description: 'Pasta fresca con tiras de lomo saltado, tomate y albahaca',
        priceBs: 95,
        photoPath: null,
        availability: 'disponible',
        isFeatured: false,
      },
      {
        id: 11,
        categoryId: 3,
        name: 'Ñoquis de papa morada',
        description: 'Ñoquis artesanales con salsa de queso y nueces tostadas',
        priceBs: 82,
        photoPath: null,
        availability: 'disponible',
        isFeatured: false,
      },
    ],
  },
  {
    id: 4,
    name: 'Postres',
    slug: 'postres',
    dishes: [
      {
        id: 12,
        categoryId: 4,
        name: 'Cheesecake de tumbo',
        description: 'Cheesecake cremoso con coulis de tumbo y galleta de canela',
        priceBs: 52,
        photoPath: null,
        availability: 'disponible',
        isFeatured: true,
      },
      {
        id: 13,
        categoryId: 4,
        name: 'Helado de canela y api',
        description: 'Tres bolas artesanales con galleta de quinua',
        priceBs: 38,
        photoPath: null,
        availability: 'disponible',
        isFeatured: false,
      },
      {
        id: 14,
        categoryId: 4,
        name: 'Brownie de chocolate',
        description: 'Brownie tibio con helado de vainilla y salsa de chocolate amargo',
        priceBs: 48,
        photoPath: null,
        availability: 'disponible',
        isFeatured: false,
      },
    ],
  },
  {
    id: 5,
    name: 'Bebidas',
    slug: 'bebidas',
    dishes: [
      {
        id: 15,
        categoryId: 5,
        name: 'Limonada de cedrón',
        description: 'Limonada fresca con hierba cedrón y menta',
        priceBs: 28,
        photoPath: null,
        availability: 'disponible',
        isFeatured: false,
      },
      {
        id: 16,
        categoryId: 5,
        name: 'Jugo de tumbo',
        description: 'Jugo natural de tumbo con toque de miel',
        priceBs: 25,
        photoPath: null,
        availability: 'disponible',
        isFeatured: false,
      },
      {
        id: 17,
        categoryId: 5,
        name: 'Api caliente',
        description: 'Bebida tradicional de maíz morado con canela',
        priceBs: 22,
        photoPath: null,
        availability: 'disponible',
        isFeatured: false,
      },
      {
        id: 18,
        categoryId: 5,
        name: 'Copa de vino tinto boliviano',
        description: 'Vino tinto de altura, valle de Tarija',
        priceBs: 45,
        photoPath: null,
        availability: 'disponible',
        isFeatured: false,
      },
      {
        id: 19,
        categoryId: 5,
        name: 'Singani sour',
        description: 'Cóctel clásico con singani, limón y clara de huevo',
        priceBs: 42,
        photoPath: null,
        availability: 'disponible',
        isFeatured: false,
      },
    ],
  },
];

async function fetchMenuFromSupabase(): Promise<PublicMenuCategory[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !anonKey || url.includes('your-project')) {
    return DEMO_CATEGORIES;
  }

  try {
    // Cliente anónimo sin cookies para cacheo público seguro por tag 'menu'
    const supabase = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [{ data: categories, error: catErr }, { data: dishes, error: dishErr }] =
      await Promise.all([
        supabase
          .from('menu_categories')
          .select('id, name, slug, sort_order')
          .eq('is_visible', true)
          .order('sort_order', { ascending: true })
          .order('id', { ascending: true }),
        supabase
          .from('dishes')
          .select(
            'id, category_id, name, description, price_bs, photo_path, availability, sold_out_on, is_featured, sort_order'
          )
          .eq('is_visible', true)
          .order('sort_order', { ascending: true })
          .order('id', { ascending: true }),
      ]);

    if (catErr || dishErr || !categories || !dishes) {
      return DEMO_CATEGORIES;
    }

    const today = getTodayLaPaz();
    const dishMap = new Map<number, PublicDish[]>();

    for (const row of dishes) {
      const rawAvailability = row.availability as DishAvailability;
      const isExpiredSoldOut =
        rawAvailability === 'agotado_hoy' &&
        row.sold_out_on !== null &&
        row.sold_out_on < today;

      const item: PublicDish = {
        id: row.id,
        categoryId: row.category_id,
        name: row.name,
        description: row.description,
        priceBs: Number(row.price_bs),
        photoPath: row.photo_path,
        availability: isExpiredSoldOut ? 'disponible' : rawAvailability,
        isFeatured: Boolean(row.is_featured),
      };

      const existing = dishMap.get(row.category_id) ?? [];
      existing.push(item);
      dishMap.set(row.category_id, existing);
    }

    return categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      dishes: dishMap.get(c.id) ?? [],
    }));
  } catch {
    return DEMO_CATEGORIES;
  }
}

export const getCachedPublicMenu = unstable_cache(
  fetchMenuFromSupabase,
  ['public-menu-v1'],
  { tags: ['menu'], revalidate: 300 }
);

