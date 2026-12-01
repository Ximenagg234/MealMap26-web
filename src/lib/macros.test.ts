import { describe, expect, it } from 'vitest';
import { macroGoals } from '@/test/fixtures';
import {
  EMPTY_GOALS,
  goalProgress,
  hasAllGoals,
  MACRO_FIELDS,
  macroShares,
} from './macros';

describe('metas de macros', () => {
  it('reconoce cuando las cuatro metas están configuradas', () => {
    expect(hasAllGoals(macroGoals)).toBe(true);
  });

  it('una meta en 0 cuenta como configurada', () => {
    expect(hasAllGoals({ ...macroGoals, dailyFat: 0 })).toBe(true);
  });

  it.each(MACRO_FIELDS.map(({ key }) => key))(
    'si falta %s no están completas',
    (key) => {
      expect(hasAllGoals({ ...macroGoals, [key]: null })).toBe(false);
    },
  );

  it.each([
    [1000, 2000, 0.5],
    [2500, 2000, 1.25],
    [100, null, null],
    [100, 0, 0],
  ])('el avance de %i frente a la meta %s es %s', (value, goal, expected) => {
    expect(goalProgress(value, goal)).toBe(expected);
  });

  it('calcula las calorías de los macros: 4 por gramo de proteína y de carbohidratos y 9 de grasa', () => {
    const { total, shares } = macroShares({
      protein: 150,
      carbs: 200,
      fat: 67,
    });

    expect(total).toBe(2003);
    expect(shares).toEqual([
      { macro: 'protein', kcal: 600, percent: 30 },
      { macro: 'carbs', kcal: 800, percent: 40 },
      { macro: 'fat', kcal: 603, percent: 30 },
    ]);
  });

  it('sin gramos no divide entre cero', () => {
    const { total, shares } = macroShares({ protein: 0, carbs: 0, fat: 0 });

    expect(total).toBe(0);
    expect(shares.map(({ percent }) => percent)).toEqual([0, 0, 0]);
  });

  it('sin ninguna meta no están completas', () => {
    expect(hasAllGoals(EMPTY_GOALS)).toBe(false);
  });

  it('cada campo une la meta con el macro del plan y su etiqueta', () => {
    expect(
      MACRO_FIELDS.map(({ key, macro, label }) => [key, macro, label]),
    ).toEqual([
      ['dailyCalories', 'calories', 'Calorías (kcal)'],
      ['dailyProtein', 'protein', 'Proteína (g)'],
      ['dailyCarbs', 'carbs', 'Carbohidratos (g)'],
      ['dailyFat', 'fat', 'Grasas (g)'],
    ]);
  });
});
