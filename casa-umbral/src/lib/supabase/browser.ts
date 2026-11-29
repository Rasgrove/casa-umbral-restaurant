import { createBrowserClient } from '@supabase/ssr';

/**
 * Cliente Supabase para Client Components.
 * Singleton — reutiliza la misma instancia en toda la app.
 */
export function createBrowserSupabaseClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}

