import { GROUPS, ingredientVisual, type Group } from './ingredient-visuals';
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

type ShoppingGroup = { group: Group; title: string; items: ShoppingItem[] };

// Agrupa por tipo, en el mismo orden que la nevera, y omite los grupos sin ingredientes
export function groupShoppingItems(items: ShoppingItem[]): ShoppingGroup[] {
  return (Object.keys(GROUPS) as Group[])
    .map((group) => ({
      group,
      title: GROUPS[group],
      items: items.filter(
        (item) => ingredientVisual(item.name).group === group,
      ),
    }))
    .filter(({ items: grouped }) => grouped.length > 0);
}
