import { Clock } from 'lucide-react';
import Link from 'next/link';
import type { RecipeSummary } from '@/lib/catalog';
import { FoodImage } from '@/components/ui/FoodImage';
import { RecipeName } from '@/components/recipes/RecipeName';
import { DietBadges } from './DietBadges';
import { MacroBadges } from './MacroBadges';

export function RecipeCard({ recipe }: { recipe: RecipeSummary }) {
  return (
    <li>
      <Link
        href={`/recetas/${recipe.id}`}
        className="flex h-full flex-col gap-3 rounded-card bg-card p-4 shadow-soft transition duration-200 hover:bg-soft"
      >
        <FoodImage url={recipe.imageUrl} className="h-40 w-full rounded-card" />
        <span className="text-sm font-semibold text-muted">
          {recipe.category.name}
        </span>
        <span className="text-lg font-semibold break-words">
          <RecipeName name={recipe.name} />
        </span>
        <span className="flex items-center gap-1 text-sm text-muted">
          <Clock aria-hidden className="size-4" />
          {recipe.prepTimeMinutes} min
        </span>
        <DietBadges diet={recipe.diet} allergens={recipe.allergens} />
        <MacroBadges macros={recipe} />
      </Link>
    </li>
  );
}
