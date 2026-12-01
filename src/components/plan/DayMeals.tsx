import { Clock } from 'lucide-react';
import Link from 'next/link';
import { MacroBadges } from '@/components/recipes/MacroBadges';
import { MEAL_LABELS, type PlanMeal } from '@/lib/meal-plan';

// Las comidas de un día, cada una con enlace al detalle de su receta
export function DayMeals({ meals }: { meals: PlanMeal[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {meals.map(({ mealType, recipe }) => (
        <li key={mealType}>
          <Link
            href={`/recetas/${recipe.id}`}
            className="flex h-full flex-col gap-3 rounded-card bg-card p-4 shadow-soft transition duration-200 hover:bg-soft"
          >
            <span className="text-sm font-semibold text-muted">
              {MEAL_LABELS[mealType]}
            </span>
            <span className="text-lg font-semibold break-words">
              {recipe.name}
            </span>
            <span className="flex items-center gap-1 text-sm text-muted">
              <Clock aria-hidden className="size-4" />
              {recipe.prepTimeMinutes} min
            </span>
            <MacroBadges macros={recipe} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
