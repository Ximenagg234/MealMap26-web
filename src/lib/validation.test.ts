import { describe, expect, it } from 'vitest';
import { emailSchema, newPasswordSchema } from './validation';

describe('validación de formularios', () => {
  it('quita los espacios del correo', () => {
    expect(emailSchema.parse('  ana@example.com ')).toBe('ana@example.com');
  });

  it('rechaza un correo sin formato', () => {
    expect(emailSchema.safeParse('ana').success).toBe(false);
  });

  it.each([
    [7, false],
    [8, true],
    [72, true],
    [73, false],
  ])('una contraseña de %i caracteres es válida: %s', (length, valid) => {
    expect(newPasswordSchema.safeParse('a'.repeat(length)).success).toBe(valid);
  });
});
