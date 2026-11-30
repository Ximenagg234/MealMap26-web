import { z } from 'zod';

export const emailSchema = z
  .string()
  .trim()
  .pipe(z.email('Escribe un correo válido'));

// Mismos límites que valida la API (72 es el máximo de bcrypt)
export const newPasswordSchema = z
  .string()
  .min(8, 'Usa al menos 8 caracteres')
  .max(72, 'Usa máximo 72 caracteres');

export const totpCodeSchema = z
  .string()
  .regex(/^\d{6}$/, 'El código tiene 6 dígitos');
