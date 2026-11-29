import 'server-only';

import { createClient } from '@supabase/supabase-js';

/**
 * Cliente admin de Supabase — solo para uso en servidor.
 * Usa la clave service_role para operaciones privilegiadas.
 * NUNCA importar en componentes cliente.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error(
      'Faltan variables de entorno NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SECRET_KEY'
    );
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

