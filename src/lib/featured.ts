import type { RecipeSummary } from './catalog';

// La misma sugerencia durante todo el día, entre las recetas que tienen foto
export function recipeOfTheDay(
  recipes: RecipeSummary[],
  date: Date,
): RecipeSummary | null {
  const pictured = recipes.filter((recipe) => recipe.imageUrl);
  if (pictured.length === 0) return null;
  const day = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  // Un salto grande evita que días seguidos caigan en recetas vecinas del alfabeto
  return pictured[(day * 7919) % pictured.length];
}

export function greeting(date: Date): string {
  const hour = date.getHours();
  if (hour < 12) return 'Buenos días';
  return hour < 19 ? 'Buenas tardes' : 'Buenas noches';
}
