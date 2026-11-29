import 'server-only';

import { headers } from 'next/headers';

interface BucketEntry {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, BucketEntry>();

/**
 * Extrae la IP del cliente de forma segura desde cabeceras Netlify/Proxy.
 */
async function getClientIp(): Promise<string> {
  try {
    const h = await headers();
    const nfIp = h.get('x-nf-client-connection-ip');
    if (nfIp) return nfIp.trim();
    const forwarded = h.get('x-forwarded-for');
    if (forwarded) return forwarded.split(',')[0].trim();
    const realIp = h.get('x-real-ip');
    if (realIp) return realIp.trim();
  } catch {
    // Contexto sin headers (tests)
  }
  return 'unknown';
}

/**
 * Limitador simple en memoria por IP y acción para proteger endpoints públicos.
 * No guarda ni registra datos personales.
 */
export async function checkRateLimit(
  actionKey: string,
  limit = 15,
  windowMs = 60_000
): Promise<{ allowed: boolean }> {
  const ip = await getClientIp();
  const key = `${actionKey}:${ip}`;
  const now = Date.now();

  if (buckets.size > 2000) {
    for (const [k, entry] of buckets.entries()) {
      if (entry.resetAt <= now) buckets.delete(k);
    }
  }

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }

  if (existing.count >= limit) {
    return { allowed: false };
  }

  existing.count += 1;
  return { allowed: true };
}

