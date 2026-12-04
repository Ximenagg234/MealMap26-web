import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { FavoriteButton } from '@/components/recipes/FavoriteButton';
import { RecipeName } from '@/components/recipes/RecipeName';
import { FoodImage } from '@/components/ui/FoodImage';
import { formatNumber, type RecipeDetail } from '@/lib/catalog';
import { dishEmoji } from '@/lib/dish-visuals';
import { commonsPage } from '@/lib/images';

// La portada ocupa todo el ancho y se funde con el fondo oscuro donde va el nombre
export function RecipeHero({ recipe }: { recipe: RecipeDetail }) {
  const credit = commonsPage(recipe.imageUrl ?? '');
  const stats = [
    [`${recipe.prepTimeMinutes} min`, 'Tiempo'],
    [formatNumber(Math.round(recipe.calories)), 'kcal'],
    [`${formatNumber(Math.round(recipe.protein))} g`, 'Proteína'],
    [String(recipe.servingSize), 'Porciones'],
  ];

  return (
    <header className="immersive night -mx-5 -mt-6 flex flex-col overflow-hidden rounded-b-card bg-bg text-text lg:mx-0 lg:mt-0 lg:rounded-card">
      <div className="relative h-80 bg-card">
        <FoodImage
          url={recipe.imageUrl}
          className="size-full"
          fallback={
            <span
              aria-hidden
              className="grid size-full place-items-center text-8xl"
            >
              {dishEmoji(recipe.name)}
            </span>
          }
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-bg to-transparent"
        />
        <Link
          href="/recetas"
          aria-label="Volver a recetas"
          className="absolute top-4 left-4 grid size-11 place-items-center rounded-full bg-bg/80 backdrop-blur"
        >
          <ArrowLeft aria-hidden className="size-5" />
        </Link>
        <FavoriteButton
          id={recipe.id}
          name={recipe.name}
          className="absolute top-4 right-4"
        />
      </div>
      <div className="flex flex-col gap-3 px-5 pb-6">
        <span className="text-sm font-semibold text-focus">
          {recipe.category.name}
        </span>
        <h1 className="text-3xl leading-tight font-bold break-words">
          <RecipeName name={recipe.name} />
        </h1>
        {recipe.description && (
          <p className="text-muted">{recipe.description}</p>
        )}
        <dl className="grid grid-cols-4 gap-2">
          {stats.map(([value, label]) => (
            <div
              key={label}
              className="flex flex-col-reverse items-center rounded-button bg-card py-2"
            >
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        {credit && (
          <a
            href={credit}
            target="_blank"
            rel="noreferrer"
            className="self-end text-xs text-muted underline"
          >
            Foto: Wikimedia Commons
          </a>
        )}
      </div>
    </header>
  );
}
