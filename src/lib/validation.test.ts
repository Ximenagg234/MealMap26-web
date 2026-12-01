import { describe, expect, it } from 'vitest';
import { emailSchema, macroGoalsSchema, newPasswordSchema } from './validation';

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

describe('validación de las metas de macros', () => {
  const valid = {
    dailyCalories: '2000',
    dailyProtein: '150',
    dailyCarbs: '200',
    dailyFat: '67',
  };

  it('convierte los textos del formulario en enteros', () => {
    expect(macroGoalsSchema.parse(valid)).toEqual({
      dailyCalories: 2000,
      dailyProtein: 150,
      dailyCarbs: 200,
      dailyFat: 67,
    });
  });

  it('quita los espacios de cada valor', () => {
    const parsed = macroGoalsSchema.parse({ ...valid, dailyFat: ' 67 ' });

    expect(parsed.dailyFat).toBe(67);
  });

  it.each([
    ['dailyCalories', '499', false],
    ['dailyCalories', '500', true],
    ['dailyCalories', '10000', true],
    ['dailyCalories', '10001', false],
    ['dailyProtein', '0', true],
    ['dailyProtein', '1001', false],
    ['dailyCarbs', '1500', true],
    ['dailyCarbs', '1501', false],
    ['dailyFat', '500', true],
    ['dailyFat', '501', false],
  ])('%s con %s es válido: %s', (field, value, ok) => {
    expect(
      macroGoalsSchema.safeParse({ ...valid, [field]: value }).success,
    ).toBe(ok);
  });

  it.each([
    ['', 'Escribe un número'],
    ['   ', 'Escribe un número'],
    ['20.5', 'Usa un número entero'],
    ['-5', 'Usa un número entero'],
    ['muchos', 'Usa un número entero'],
  ])('rechaza "%s" con el mensaje "%s"', (value, message) => {
    const result = macroGoalsSchema.safeParse({
      ...valid,
      dailyProtein: value,
    });

    expect(result.error?.issues[0].message).toBe(message);
  });
});
