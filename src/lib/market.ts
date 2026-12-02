import type { RecipeDetail, RecipeLine, Unit } from './catalog';

// Una receta elegida para el mercado, con sus líneas guardadas para no volver a pedirlas
export type MarketPick = {
  recipeId: string;
  name: string;
  servingSize: number;
  servings: number;
  ingredients: RecipeLine[];
};

export type MarketItem = {
  key: string;
  ingredientId: string;
  name: string;
  unit: Unit;
  quantity: number;
  gramsPerCup: number | null;
  inFridge: boolean;
};

export function toPick(recipe: RecipeDetail): MarketPick {
  return {
    recipeId: recipe.id,
    name: recipe.name,
    servingSize: recipe.servingSize,
    servings: recipe.servingSize,
    ingredients: recipe.ingredients,
  };
}

// Suma lo que pide cada receta, escalado a las porciones elegidas; un ingrediente en la misma
// unidad es una sola línea. Lo que ya está en la nevera se marca para mostrarlo aparte.
export function buildMarketList(
  picks: MarketPick[],
  fridgeIds: ReadonlySet<string>,
): MarketItem[] {
  const lines = new Map<string, MarketItem>();
  for (const pick of picks) {
    for (const line of pick.ingredients) {
      const key = `${line.ingredientId}:${line.unit}`;
      const amount = (line.quantity * pick.servings) / pick.servingSize;
      const current = lines.get(key);
      if (current) {
        current.quantity += amount;
      } else {
        lines.set(key, {
          key,
          ingredientId: line.ingredientId,
          name: line.name,
          unit: line.unit,
          quantity: amount,
          gramsPerCup: line.gramsPerCup,
          inFridge: fridgeIds.has(line.ingredientId),
        });
      }
    }
  }
  return [...lines.values()]
    .map((item) => ({
      ...item,
      quantity:
        item.unit === 'unidad'
          ? Math.max(0.1, Math.round(item.quantity * 10) / 10)
          : Math.max(1, Math.round(item.quantity)),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));
}
