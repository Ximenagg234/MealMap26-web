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
