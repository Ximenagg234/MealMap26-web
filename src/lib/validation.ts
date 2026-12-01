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

// El campo llega como texto del formulario y sale como entero dentro de los límites de la API
const goalSchema = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, 'Escribe un número')
    .regex(/^\d+$/, 'Usa un número entero')
    .transform(Number)
    .pipe(z.number().min(min, `Mínimo ${min}`).max(max, `Máximo ${max}`));

export const macroGoalsSchema = z.object({
  dailyCalories: goalSchema(500, 10000),
  dailyProtein: goalSchema(0, 1000),
  dailyCarbs: goalSchema(0, 1500),
  dailyFat: goalSchema(0, 500),
});
