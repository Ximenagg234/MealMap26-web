import {
  INGREDIENT_TYPE_LABELS,
  INGREDIENT_TYPES,
  type IngredientType,
} from './catalog';
import type { ShoppingItem } from './meal-plan';

// "1,06 kg de pechuga de pollo" -> cantidad "1,06 kg" y texto "pechuga de pollo"
export function splitLabel(label: string): {
  quantity: string | null;
  text: string;
} {
  const index = label.indexOf(' de ');
  return index < 0
    ? { quantity: null, text: label }
    : { quantity: label.slice(0, index), text: label.slice(index + 4) };
}

type ShoppingGroup = {
  type: IngredientType;
  title: string;
  items: ShoppingItem[];
};

// Agrupa por el tipo que entrega la API, en el mismo orden que la nevera, y omite los grupos sin ingredientes
export function groupShoppingItems(items: ShoppingItem[]): ShoppingGroup[] {
  return INGREDIENT_TYPES.map((type) => ({
    type,
    title: INGREDIENT_TYPE_LABELS[type],
    items: items.filter((item) => item.type === type),
  })).filter(({ items: grouped }) => grouped.length > 0);
}
