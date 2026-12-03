import { describe, expect, it } from 'vitest';
import { fitsMeal, mealOf } from './market-sections';

describe('secciones del mercado', () => {
  it.each([
    ['Desayuno', 'breakfast'],
    ['Sopas y cremas', 'lunch'],
    ['Bebidas y batidos', 'snack'],
    ['Panadería', 'pastry'],
  ])('%s va en %s', (category, meal) => {
    expect(mealOf(category)).toBe(meal);
  });

  it('el almuerzo y la cena comparten recetas', () => {
    expect(fitsMeal('Salados', 'dinner')).toBe(true);
    expect(fitsMeal('Snack', 'dinner')).toBe(false);
  });
});
