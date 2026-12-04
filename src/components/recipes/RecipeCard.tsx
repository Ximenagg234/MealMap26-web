import { Clock } from 'lucide-react';
import Link from 'next/link';
import { FavoriteButton } from '@/components/recipes/FavoriteButton';
import { RecipeName } from '@/components/recipes/RecipeName';
import { FoodImage } from '@/components/ui/FoodImage';
import type { RecipeSummary } from '@/lib/catalog';
import { dishEmoji } from '@/lib/dish-visuals';

export function RecipeCard({ recipe }: { recipe: RecipeSummary }) {
  return (
    // Las alturas se alternan en diagonal para que el mosaico no parezca una tabla
    <li className="relative mb-3 break-inside-avoid [&:nth-child(4n+1)_.cover]:aspect-[3/4] [&:nth-child(4n)_.cover]:aspect-[3/4]">
      <Link
        href={`/recetas/${recipe.id}`}
        className="flex flex-col overflow-hidden rounded-card bg-card shadow-soft transition duration-200 hover:bg-soft"
      >
        <span className="cover block aspect-square w-full bg-soft">
          <FoodImage
            url={recipe.imageUrl}
            className="size-full"
            fallback={
              <span
                aria-hidden
                className="grid size-full place-items-center text-6xl"
              >
                {dishEmoji(recipe.name)}
              </span>
            }
          />
        </span>
        <span className="flex flex-col gap-1 p-3">
          <span className="leading-snug font-bold break-words">
            <RecipeName name={recipe.name} />
          </span>
          <span className="flex items-center gap-1 text-xs text-muted">
            <Clock aria-hidden className="size-3.5" />
            {recipe.prepTimeMinutes} min · {Math.round(recipe.calories)} kcal
          </span>
        </span>
      </Link>
      <FavoriteButton
        id={recipe.id}
        name={recipe.name}
        className="absolute top-2 right-2"
      />
    </li>
  );
}
