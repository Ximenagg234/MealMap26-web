import { describe, expect, it } from 'vitest';
import {
  DAY_NAMES,
  formatWeek,
  MEAL_LABELS,
  todayDayOfWeek,
} from './meal-plan';

describe('utilidades del plan semanal', () => {
  it.each([
    [new Date(2026, 10, 30, 12), 1],
    [new Date(2026, 11, 2, 12), 3],
    [new Date(2026, 11, 5, 12), 6],
    [new Date(2026, 11, 6, 12), 7],
  ])(
    'el día de la semana de %s es %i (1 = lunes, 7 = domingo)',
    (date, day) => {
      expect(todayDayOfWeek(date)).toBe(day);
    },
  );

  it('usa la fecha de hoy si no se indica otra', () => {
    expect(todayDayOfWeek()).toBe(todayDayOfWeek(new Date()));
  });

  it('da nombre a los siete días, empezando por el lunes', () => {
    expect(DAY_NAMES).toHaveLength(7);
    expect(DAY_NAMES[0]).toBe('Lunes');
    expect(DAY_NAMES[6]).toBe('Domingo');
  });

  it('da nombre a las cuatro comidas', () => {
    expect(MEAL_LABELS).toEqual({
      BREAKFAST: 'Desayuno',
      LUNCH: 'Almuerzo',
      DINNER: 'Cena',
      SNACK: 'Snack',
    });
  });

  it('escribe el inicio de la semana en español', () => {
    expect(formatWeek('2026-11-30')).toBe('30 de noviembre');
  });
});
