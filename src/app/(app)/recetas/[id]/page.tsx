'use client';

import { ArrowLeft, Clock, ShoppingBasket, Users } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DietBadges } from '@/components/recipes/DietBadges';
import { MacroBadges } from '@/components/recipes/MacroBadges';
import { MeasureToggle } from '@/components/recipes/MeasureToggle';
import { ServingsStepper } from '@/components/recipes/ServingsStepper';
import { RecipeName } from '@/components/recipes/RecipeName';
import { Alert } from '@/components/ui/Alert';
import { FoodImage } from '@/components/ui/FoodImage';
import { PageHeader } from '@/components/ui/PageHeader';
import { type RecipeDetail } from '@/lib/catalog';
import { formatLineAmount, type MeasureSystem } from '@/lib/cups';
import { authRequest, useAuthStore } from '@/stores/auth-store';
import { useMarketStore } from '@/stores/market-store';
import { MAX_SERVINGS, scaleQuantity } from '@/lib/recipe-scaling';
import { errorMessage } from '@/stores/create-resource-store';

export default function RecipeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [recipe, setRecipe] = useState<RecipeDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Hasta que la persona elija, se muestran las porciones con las que está escrita la receta
  const [chosenServings, setChosenServings] = useState<number | null>(null);
  const [measure, setMeasure] = useState<MeasureSystem>('g');
  const isUser = useAuthStore((state) => state.user?.role === 'USER');
  const market = useMarketStore();

  useEffect(() => {
    authRequest<RecipeDetail>(`/recipes/${id}`)
      .then(setRecipe)
      .catch((cause) => setError(errorMessage(cause)));
  }, [id]);

  const servings = chosenServings ?? recipe?.servingSize ?? 0;

  return (
    <>
      <Link href="/recetas" className="flex items-center gap-2 font-semibold">
        <ArrowLeft aria-hidden className="size-5" />
        Volver a recetas
      </Link>
      {error && <Alert message={error} />}
      {!recipe && !error && (
        <p role="status" className="text-muted">
          Cargando…
        </p>
      )}
      {recipe && (
        <>
          <PageHeader
            title={<RecipeName name={recipe.name} />}
            description={recipe.description ?? undefined}
          />
          <FoodImage
            url={recipe.imageUrl}
            className="h-56 w-full rounded-card"
          />
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            <span>{recipe.category.name}</span>
            <span className="flex items-center gap-1">
              <Clock aria-hidden className="size-4" />
              {recipe.prepTimeMinutes} min
            </span>
            <span className="flex items-center gap-1">
              <Users aria-hidden className="size-4" />
              {recipe.servingSize} porciones
            </span>
          </p>
          <DietBadges diet={recipe.diet} allergens={recipe.allergens} />
          {isUser &&
            (market.picks.some((pick) => pick.recipeId === recipe.id) ? (
              <Link
                href="/mercado"
                className="flex min-h-11 items-center gap-2 self-start font-semibold text-focus"
              >
                <ShoppingBasket aria-hidden className="size-5" />
                En tu mercado: ver la lista
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => market.add(recipe)}
                className="flex min-h-11 items-center gap-2 self-start rounded-full bg-primary px-5 font-semibold text-on-primary"
              >
                <ShoppingBasket aria-hidden className="size-5" />
                Agregar al mercado
              </button>
            ))}
          <section aria-labelledby="macros" className="flex flex-col gap-2">
            <h2 id="macros" className="font-semibold">
              Macros por porción
            </h2>
            <MacroBadges macros={recipe} />
          </section>
          <section
            aria-labelledby="ingredientes"
            className="flex flex-col gap-2"
          >
            <h2 id="ingredientes" className="font-semibold">
              Ingredientes
            </h2>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted">{`Para ${servings} ${servings === 1 ? 'porción' : 'porciones'}`}</p>
              <ServingsStepper
                value={servings}
                max={Math.max(MAX_SERVINGS, recipe.servingSize)}
                onChange={setChosenServings}
              />
            </div>
            <MeasureToggle value={measure} onChange={setMeasure} />
            {measure === 'tazas' && (
              <p className="text-sm text-muted">
                Tazas de 240 ml. Cada ingrediente pesa distinto: una taza de
                arroz no es una taza de harina. Lo que no se mide en tazas
                (carnes, huevos, panes) sigue en gramos o unidades.
              </p>
            )}
            <ul className="divide-y divide-border rounded-card bg-card px-4 shadow-soft">
              {recipe.ingredients.map((line) => (
                <li
                  key={line.ingredientId}
                  className="flex justify-between gap-3 py-3"
                >
                  <span>{line.name}</span>
                  <span className="font-semibold text-focus tabular-nums">
                    {formatLineAmount(
                      (line.quantity * servings) / recipe.servingSize,
                      line.unit,
                      line.gramsPerCup,
                      measure,
                      scaleQuantity(
                        line.quantity,
                        line.unit,
                        recipe.servingSize,
                        servings,
                      ),
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          {recipe.instructions && (
            <section
              aria-labelledby="preparacion"
              className="flex flex-col gap-2"
            >
              <h2 id="preparacion" className="font-semibold">
                Preparación
              </h2>
              <ol className="flex list-decimal flex-col gap-2 rounded-card bg-card py-4 pr-4 pl-9 shadow-soft">
                {recipe.instructions
                  .split('\n')
                  .map((step) => step.replace(/^\s*\d+[.)]\s*/, '').trim())
                  .filter(Boolean)
                  .map((step, index) => (
                    <li key={index}>{step}</li>
                  ))}
              </ol>
            </section>
          )}
        </>
      )}
    </>
  );
}
