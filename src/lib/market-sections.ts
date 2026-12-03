export type MealId = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'pastry';

export type MealSection = { id: MealId; label: string; emoji: string };

export const MEAL_SECTIONS: MealSection[] = [
  { id: 'breakfast', label: 'Desayuno', emoji: '🍳' },
  { id: 'lunch', label: 'Almuerzo', emoji: '🍲' },
  { id: 'dinner', label: 'Cena', emoji: '🌙' },
  { id: 'snack', label: 'Snacks', emoji: '🥨' },
  { id: 'pastry', label: 'Repostería y panadería', emoji: '🧁' },
];

const SNACKS = ['Snack', 'Postres y repostería', 'Bebidas y batidos'];

const PASTRY = [
  'Tortas y cakes',
  'Cheesecakes y postres fríos',
  'Galletas y brownies',
  'Cupcakes y muffins',
  'Panadería',
  'Chocolates y trufas',
  'Bases, cremas y rellenos',
];

// Almuerzo y cena comparten recetas: todo lo que no es desayuno, snack ni repostería
export function fitsMeal(category: string, meal: MealId): boolean {
  if (meal === 'breakfast') return category === 'Desayuno';
  if (meal === 'snack') return SNACKS.includes(category);
  if (meal === 'pastry') return PASTRY.includes(category);
  return !['Desayuno', ...SNACKS, ...PASTRY].includes(category);
}

// Sección de una receta agregada desde su detalle
export function mealOf(category: string): MealId {
  return MEAL_SECTIONS.find((section) => fitsMeal(category, section.id))!.id;
}
