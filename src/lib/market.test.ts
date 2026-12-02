import { describe, expect, it } from 'vitest';
import { recipeDetail } from '@/test/fixtures';
import { buildMarketList, toPick } from './market';

describe('buildMarketList', () => {
  it('escala por porciones y junta el mismo ingrediente de varias recetas', () => {
    const pick = toPick(recipeDetail); // 2 porciones: 400 g de pollo y 2 unidades
    const double = { ...pick, recipeId: 'otra', servings: 4 };

    const items = buildMarketList([pick, double], new Set());

    expect(items.map((item) => [item.name, item.quantity, item.unit])).toEqual([
      ['Arroz blanco', 6, 'unidad'],
      ['Pechuga de pollo', 1200, 'g'],
    ]);
  });

  it('marca lo que ya está en la nevera', () => {
    const items = buildMarketList(
      [toPick(recipeDetail)],
      new Set([recipeDetail.ingredients[0].ingredientId]),
    );

    expect(items.find((item) => item.inFridge)?.name).toBe('Pechuga de pollo');
  });

  it('nunca redondea a cero algo que lleva la receta', () => {
    const pick = { ...toPick(recipeDetail), servings: 1, servingSize: 1000 };

    const [first] = buildMarketList([pick], new Set());

    expect(first.quantity).toBeGreaterThan(0);
  });
});
