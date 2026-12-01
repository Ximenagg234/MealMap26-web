import { describe, expect, it } from 'vitest';
import { macroGoals } from '@/test/fixtures';
import {
  EMPTY_GOALS,
  goalProgress,
  GRAM_MACROS,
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
    expect(shares.map(({ macro, percent }) => [macro, percent])).toEqual([
      ['protein', 30],
      ['carbs', 40],
      ['fat', 30],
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

  it('los macros en gramos dejan fuera las calorías y llevan cada uno su inicial y sus colores', () => {
    expect(
      GRAM_MACROS.map(({ macro, name, letter, dot, color }) => [
        macro,
        name,
        letter,
        dot,
        color,
      ]),
    ).toEqual([
      ['protein', 'Proteína', 'P', 'bg-macro-protein', 'text-macro-protein'],
      ['carbs', 'Carbohidratos', 'C', 'bg-macro-carbs', 'text-macro-carbs'],
      ['fat', 'Grasas', 'G', 'bg-macro-fat', 'text-macro-fat'],
    ]);
  });
});
