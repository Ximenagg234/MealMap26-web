import { describe, expect, it } from 'vitest';
import { makeRecipe } from '@/test/fixtures';
import { greeting, recipeOfTheDay } from './featured';

describe('inicio', () => {
  it('saluda según la hora', () => {
    expect(greeting(new Date(2026, 0, 1, 8))).toBe('Buenos días');
    expect(greeting(new Date(2026, 0, 1, 15))).toBe('Buenas tardes');
    expect(greeting(new Date(2026, 0, 1, 22))).toBe('Buenas noches');
  });

  it('propone la misma receta con foto durante el día', () => {
    const recipes = [makeRecipe(1), makeRecipe(2, { imageUrl: 'https://a' })];
    expect(recipeOfTheDay(recipes, new Date(2026, 0, 1))?.id).toBe('rec-2');
    expect(recipeOfTheDay([makeRecipe(1)], new Date())).toBeNull();
  });
});
