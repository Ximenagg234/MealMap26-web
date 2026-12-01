import { describe, expect, it } from 'vitest';
import {
  DAY_NAMES,
  DAY_SHORT_NAMES,
  dayNumber,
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

  it('abrevia los siete días con tres letras', () => {
    expect(DAY_SHORT_NAMES).toEqual([
      'Lun',
      'Mar',
      'Mié',
      'Jue',
      'Vie',
      'Sáb',
      'Dom',
    ]);
  });

  it.each([
    [1, 30],
    [2, 1],
    [7, 6],
  ])(
    'el día %i de la semana que empieza el 30 de noviembre es el %i',
    (day, number) => {
      expect(dayNumber('2026-11-30', day)).toBe(number);
    },
  );
});
