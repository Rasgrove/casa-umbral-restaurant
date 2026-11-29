import { z } from 'zod/v4';
import { normalizePhone } from '@/lib/phone';

/** Validación compartida para reserva pública (cliente y servidor). */
export const reservationSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido'),
  partySize: z
    .number()
    .int()
    .min(1, 'Mínimo 1 persona')
    .max(12, 'Para más de 12 personas, contacte al restaurante'),
  service: z.enum(['almuerzo', 'cena'], {
    error: 'Seleccione almuerzo o cena',
  }),
  slotTime: z.string().min(1, 'Seleccione un horario'),
  guestName: z
    .string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'Nombre demasiado largo'),
  guestPhone: z
    .string()
    .min(8, 'El celular debe tener al menos 8 dígitos')
    .transform((val) => normalizePhone(val))
    .refine((val): val is string => val !== null, {
      message: 'Número de celular inválido. Use formato boliviano (8 dígitos) o internacional (+código país)',
    }),
  guestEmail: z
    .string()
    .email('Correo electrónico inválido')
    .optional()
    .or(z.literal('')),
  areaPreference: z
    .enum(['salon', 'terraza'])
    .optional()
    .or(z.literal('')),
  notes: z
    .string()
    .max(300, 'Las observaciones no deben exceder 300 caracteres')
    .optional()
    .or(z.literal('')),
  honeypot: z.string().max(0).optional(), // Anti-spam
});

export type ReservationInput = z.infer<typeof reservationSchema>;

/** Validación para buscar/cancelar reserva. */
export const manageReservationSchema = z.object({
  code: z
    .string()
    .regex(/^CU-[A-HJ-NP-Z2-9]{6}$/, 'Código de reserva inválido'),
  phone: z
    .string()
    .min(8, 'El celular debe tener al menos 8 dígitos')
    .transform((val) => normalizePhone(val))
    .refine((val): val is string => val !== null, {
      message: 'Número de celular inválido',
    }),
});

/** Validación para lista de espera. */
export const waitlistSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  phone: z
    .string()
    .min(8)
    .transform((val) => normalizePhone(val))
    .refine((val): val is string => val !== null, {
      message: 'Número de celular inválido',
    }),
  partySize: z.number().int().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  preferredTime: z.string().optional(),
  notes: z.string().max(300).optional(),
});

/** Validación del login admin. */
export const loginSchema = z.object({
  email: z.string().email('Correo electrónico inválido'),
  password: z.string().min(12, 'La contraseña debe tener al menos 12 caracteres'),
});

/** Validación para plato del menú. */
export const dishSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  priceBs: z.number().positive('El precio debe ser mayor a 0'),
  categoryId: z.number().int().positive(),
  availability: z.enum(['disponible', 'agotado_hoy', 'no_disponible_temporalmente']),
  isFeatured: z.boolean().default(false),
  isVisible: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

