/**
 * Normalización de celulares a E.164.
 * Bolivia: si son 8 dígitos y empiezan con 6 o 7, anteponer +591.
 * Internacional: exigir formato con código de país.
 */

const BOLIVIA_MOBILE_RE = /^[67]\d{7}$/;
const E164_RE = /^\+[1-9]\d{6,14}$/;

export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/[\s\-().]/g, '');

  // Ya tiene formato E.164
  if (digits.startsWith('+')) {
    return E164_RE.test(digits) ? digits : null;
  }

  // Celular boliviano de 8 dígitos
  if (BOLIVIA_MOBILE_RE.test(digits)) {
    return `+591${digits}`;
  }

  // Con código de país sin + (debe tener más de 8 dígitos para no confundir con celular BO sin prefijo válido)
  if (digits.length > 8) {
    const withPlus = `+${digits}`;
    if (E164_RE.test(withPlus)) {
      return withPlus;
    }
  }

  return null;
}

/** Muestra formato amigable del celular. */
export function formatPhoneDisplay(e164: string): string {
  if (e164.startsWith('+591') && e164.length === 12) {
    const local = e164.slice(4);
    return `${local.slice(0, 4)} ${local.slice(4)}`;
  }
  return e164;
}

