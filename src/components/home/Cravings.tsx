'use client';

import { Clock } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';
import { OriginDoodle } from '@/components/recipes/OriginDoodle';
import { RecipeName } from '@/components/recipes/RecipeName';
import { FoodImage } from '@/components/ui/FoodImage';
import { recipeOfTheDay } from '@/lib/featured';
import { countOrigins } from '@/lib/recipe-origin';
import { useRecipesStore } from '@/stores/catalog-stores';
import { useRecipeListStore } from '@/stores/recipe-list-store';

// Atajos por procedencia y una receta con foto para antojarse
export function Cravings() {
  const { items, load } = useRecipesStore();

  useEffect(() => {
    void load('');
  }, [load]);

  const featured = recipeOfTheDay(items, new Date());
  const origins = countOrigins(items.map((recipe) => recipe.name));

  return (
    <>
      {origins.length > 1 && (
        <nav aria-label="De dónde vienen">
          <ul className="flex gap-4 overflow-x-auto pb-1">
            {origins.map(([origin]) => (
              <li key={origin} className="shrink-0">
                <Link
                  href="/recetas"
                  onClick={() =>
                    useRecipeListStore.setState({
                      origin,
                      page: 1,
                      scroll: 0,
                    })
                  }
                  className="flex w-18 flex-col items-center gap-1 text-center"
                >
                  <span className="grid size-16 place-items-center rounded-full border-2 border-focus bg-card">
                    <OriginDoodle origin={origin} className="size-10" />
                  </span>
                  <span className="font-logo text-sm">{origin}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {featured && (
        <section aria-labelledby="antojo" className="flex flex-col gap-2">
          <h2 id="antojo" className="text-lg font-semibold">
            Hoy se te antoja
          </h2>
          <Link
            href={`/recetas/${featured.id}`}
            className="flex flex-col overflow-hidden rounded-card bg-card shadow-soft"
          >
            <FoodImage url={featured.imageUrl} className="h-72 w-full" />
            <span className="flex flex-col gap-1 p-4">
              <span className="text-xl font-bold break-words">
                <RecipeName name={featured.name} />
              </span>
              <span className="flex items-center gap-1 text-sm text-muted">
                <Clock aria-hidden className="size-4" />
                {featured.prepTimeMinutes} min · {featured.servingSize}{' '}
                porciones
              </span>
            </span>
          </Link>
        </section>
      )}
    </>
  );
}
