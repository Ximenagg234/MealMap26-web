import { describe, expect, it } from 'vitest';
import { recipeDetail } from '@/test/fixtures';
import { buildMarketList, toPick } from './market';

describe('buildMarketList', () => {
  it('escala por porciones y junta el mismo ingrediente de varias recetas', () => {
    const pick = toPick(recipeDetail); // 2 porciones: 400 g de pollo y 2 unidades
    const double = { ...pick, recipeId: 'otra' };

    // 3 adultos y 2 niños = 4 porciones
    const items = buildMarketList([pick, double], new Set(), {
      adults: 3,
      children: 2,
    });

    expect(items.map((item) => [item.name, item.quantity, item.unit])).toEqual([
      ['Arroz blanco', 8, 'unidad'],
      ['Pechuga de pollo', 1600, 'g'],
    ]);
  });

  it('marca lo que ya está en la nevera', () => {
    const items = buildMarketList(
      [toPick(recipeDetail)],
      new Set([recipeDetail.ingredients[0].ingredientId]),
      { adults: 2, children: 0 },
    );

    expect(items.find((item) => item.inFridge)?.name).toBe('Pechuga de pollo');
  });

  it('nunca redondea a cero algo que lleva la receta', () => {
    const pick = { ...toPick(recipeDetail), servingSize: 1000 };

    const [first] = buildMarketList([pick], new Set(), {
      adults: 1,
      children: 0,
    });

    expect(first.quantity).toBeGreaterThan(0);
  });
});
