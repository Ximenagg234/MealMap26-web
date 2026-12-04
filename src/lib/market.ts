import {
  INGREDIENT_TYPE_LABELS,
  INGREDIENT_TYPES,
  type Ingredient,
  type RecipeDetail,
  type RecipeLine,
  type Unit,
} from './catalog';
import { mealOf, type MealId } from './market-sections';

// Una receta elegida para el mercado, con sus líneas guardadas para no volver a pedirlas
export type MarketPick = {
  recipeId: string;
  name: string;
  servingSize: number;
  ingredients: RecipeLine[];
  // Falta en las listas guardadas antes de separar el mercado por comidas
  meal?: MealId;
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

export function toPick(
  recipe: RecipeDetail,
  meal: MealId = mealOf(recipe.category.name),
): MarketPick {
  return {
    meal,
    recipeId: recipe.id,
    name: recipe.name,
    servingSize: recipe.servingSize,
    ingredients: recipe.ingredients,
  };
}

// Un niño come la mitad que un adulto
export const CHILD_PORTION = 0.5;

export type Diners = { adults: number; children: number };

export const portionsOf = ({ adults, children }: Diners) =>
  adults + children * CHILD_PORTION;

// Suma lo que pide cada receta, escalado a quienes van a comer; un ingrediente en la misma
// unidad es una sola línea. Lo que ya está en la nevera se marca para mostrarlo aparte.
export function buildMarketList(
  picks: MarketPick[],
  fridgeIds: ReadonlySet<string>,
  diners: Diners,
): MarketItem[] {
  const lines = new Map<string, MarketItem>();
  for (const pick of picks) {
    for (const line of pick.ingredients) {
      const key = `${line.ingredientId}:${line.unit}`;
      const amount = (line.quantity * portionsOf(diners)) / pick.servingSize;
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

// Agrupa por pasillo; lo que aún no se sabe de qué tipo es queda junto al final
export function groupByAisle(items: MarketItem[], catalog: Ingredient[]) {
  const types = new Map(catalog.map(({ id, type }) => [id, type]));
  const aisles = INGREDIENT_TYPES.map((type) => ({
    title: INGREDIENT_TYPE_LABELS[type],
    items: items.filter((item) => types.get(item.ingredientId) === type),
  }));
  const rest = items.filter((item) => !types.has(item.ingredientId));
  return [...aisles, { title: 'Otros', items: rest }].filter(
    (aisle) => aisle.items.length > 0,
  );
}
