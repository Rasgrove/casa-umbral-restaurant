import { describe, expect, it } from 'vitest';
import { formatPhoneDisplay, normalizePhone } from '@/lib/phone';

describe('Normalización de teléfonos (E.164)', () => {
  it('antepone +591 a celulares bolivianos de 8 dígitos iniciados en 6 o 7', () => {
    expect(normalizePhone('71234567')).toBe('+59171234567');
    expect(normalizePhone('69876543')).toBe('+59169876543');
    expect(normalizePhone('7123 4567')).toBe('+59171234567');
    expect(normalizePhone('712-34567')).toBe('+59171234567');
  });

  it('mantiene números internacionales válidos en formato E.164', () => {
    expect(normalizePhone('+59171234567')).toBe('+59171234567');
    expect(normalizePhone('+1 415 555 0199')).toBe('+14155550199');
    expect(normalizePhone('+34 612 345 678')).toBe('+34612345678');
  });

  it('rechaza números inválidos o muy cortos', () => {
    expect(normalizePhone('12345')).toBeNull();
    expect(normalizePhone('51234567')).toBeNull(); // en Bolivia celulares empiezan con 6 o 7
    expect(normalizePhone('abc')).toBeNull();
    expect(normalizePhone('')).toBeNull();
  });

  it('formatea celulares bolivianos de forma legible', () => {
    expect(formatPhoneDisplay('+59171234567')).toBe('7123 4567');
    expect(formatPhoneDisplay('+14155550199')).toBe('+14155550199');
  });
});

