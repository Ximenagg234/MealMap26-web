import {
  ChevronRight,
  Coffee,
  Cookie,
  Flame,
  Moon,
  Utensils,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { MacroDots } from '@/components/recipes/MacroDots';
import { RecipeName } from '@/components/recipes/RecipeName';
import { FoodImage } from '@/components/ui/FoodImage';
import { formatNumber } from '@/lib/catalog';
import { MEAL_LABELS, type MealType, type PlanMeal } from '@/lib/meal-plan';

const MEAL_ICONS: Record<MealType, LucideIcon> = {
  BREAKFAST: Coffee,
  LUNCH: Utensils,
  DINNER: Moon,
  SNACK: Cookie,
};

// Las comidas de un día en filas compactas, cada una con enlace al detalle de su receta
export function DayMeals({ meals }: { meals: PlanMeal[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {meals.map(({ mealType, recipe }) => {
        const Icon = MEAL_ICONS[mealType];

        return (
          <li key={mealType}>
            <Link
              href={`/recetas/${recipe.id}`}
              className="flex h-full items-center gap-4 rounded-card bg-card p-4 shadow-soft transition duration-200 hover:bg-soft"
            >
              <FoodImage
                url={recipe.imageUrl}
                className="size-16 shrink-0 rounded-button"
                fallback={
                  <span className="grid size-16 shrink-0 place-items-center rounded-button bg-soft">
                    <Icon aria-hidden className="size-5" />
                  </span>
                }
              />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-center gap-1 text-sm text-muted">
                  <span className="font-semibold">{MEAL_LABELS[mealType]}</span>
                  <span aria-hidden>·</span>
                  <span>{recipe.prepTimeMinutes} min</span>
                </span>
                <span className="font-semibold break-words">
                  <RecipeName name={recipe.name} />
                </span>
                <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="flex items-center gap-1 font-bold tabular-nums">
                    <Flame aria-hidden className="size-4 text-focus" />
                    {formatNumber(recipe.calories)} kcal
                  </span>
                  <MacroDots macros={recipe} />
                </span>
              </span>
              <ChevronRight
                aria-hidden
                className="size-5 shrink-0 text-muted"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
