'use client';

import { ChefHat, Refrigerator } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { IngredientPicker } from '@/components/fridge/IngredientPicker';
import { MacroBadges } from '@/components/recipes/MacroBadges';
import { RecipeName } from '@/components/recipes/RecipeName';
import { FoodImage } from '@/components/ui/FoodImage';
import { Alert } from '@/components/ui/Alert';
import { DataState } from '@/components/ui/DataState';
import { PageHeader } from '@/components/ui/PageHeader';
import { SelectField } from '@/components/ui/SelectField';
import type { Ingredient } from '@/lib/catalog';
import { useIngredientsStore } from '@/stores/catalog-stores';
import { errorMessage } from '@/stores/create-resource-store';
import { useFridgeStore } from '@/stores/fridge-store';

const MISSING_OPTIONS = [0, 1, 2, 3, 4, 5].map((count) => ({
  value: String(count),
  label: count === 0 ? 'Ninguno (la puedo preparar ya)' : `Hasta ${count}`,
}));

export default function FridgePage() {
  const fridge = useFridgeStore();
  const catalog = useIngredientsStore();
  const { items: ingredients, load: loadIngredients } = catalog;
  const { load, loadSuggestions } = fridge;

  const [maxMissing, setMaxMissing] = useState('0');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void load();
    void loadIngredients('');
  }, [load, loadIngredients]);

  useEffect(() => {
    void loadSuggestions(Number(maxMissing));
  }, [loadSuggestions, maxMissing, fridge.items]);

  const inFridge = new Set(fridge.items.map((item) => item.ingredientId));

  const act = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      await action();
      setMessage(success);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  const toggle = ({ id, name }: Ingredient) =>
    inFridge.has(id)
      ? act(() => fridge.remove(id), `${name} salió de tu nevera`)
      : act(() => fridge.add(id), `${name} se agregó a tu nevera`);

  return (
    <>
      <PageHeader
        title="Nevera"
        description="Tus ingredientes y qué cocinar con ellos"
      />
      {/* El éxito se ve en la tarjeta y en el contador; el aviso es para lectores de pantalla */}
      <p role="status" className="sr-only">
        {message}
      </p>
      {error && <Alert message={error} />}

      <section aria-labelledby="contenido" className="flex flex-col gap-3">
        <h2 id="contenido" className="text-lg font-semibold">
          ¿Qué tienes ya?
        </h2>
        <p className="text-sm text-muted">
          Toca un alimento para ponerlo en tu nevera o quitarlo. Tienes{' '}
          {fridge.items.length}{' '}
          {fridge.items.length === 1 ? 'ingrediente' : 'ingredientes'}.
        </p>
        <DataState
          status={catalog.status === 'ready' ? fridge.status : catalog.status}
          error={catalog.status === 'error' ? catalog.error : fridge.error}
          isEmpty={ingredients.length === 0}
          emptyTitle="No hay ingredientes"
          emptyIcon={Refrigerator}
          emptyDescription="El catálogo todavía no tiene alimentos."
          onRetry={() => {
            void load();
            void loadIngredients('');
          }}
        >
          <IngredientPicker
            ingredients={ingredients}
            selectedIds={inFridge}
            disabled={busy}
            onToggle={toggle}
          />
        </DataState>
      </section>

      <section aria-labelledby="sugerencias" className="flex flex-col gap-3">
        <h2 id="sugerencias" className="font-semibold">
          ¿Qué cocino?
        </h2>
        <SelectField
          label="Ingredientes que pueden faltar"
          options={MISSING_OPTIONS}
          value={maxMissing}
          onChange={(event) => setMaxMissing(event.target.value)}
        />
        <DataState
          status={fridge.suggestionsStatus}
          error={fridge.suggestionsError}
          isEmpty={fridge.suggestions.length === 0}
          emptyTitle="Sin sugerencias"
          emptyIcon={ChefHat}
          emptyDescription="Agrega más ingredientes o permite que falten algunos."
          onRetry={() => void loadSuggestions(Number(maxMissing))}
        >
          <ul className="flex flex-col gap-3">
            {fridge.suggestions.map(
              ({ recipe, matchedIngredients, totalIngredients, ...rest }) => (
                <li
                  key={recipe.id}
                  className="flex flex-col gap-2 rounded-card bg-card p-4 shadow-soft"
                >
                  <FoodImage
                    url={recipe.imageUrl}
                    className="h-40 w-full rounded-button"
                  />
                  <Link
                    href={`/recetas/${recipe.id}`}
                    className="text-lg font-semibold underline-offset-4 hover:underline"
                  >
                    <RecipeName name={recipe.name} />
                  </Link>
                  <p className="text-sm text-muted">
                    Tienes {matchedIngredients} de {totalIngredients}{' '}
                    ingredientes
                  </p>
                  {rest.canPrepare ? (
                    <p className="text-sm font-semibold">
                      Puedes prepararla ya
                    </p>
                  ) : (
                    <p className="text-sm">
                      Te falta:{' '}
                      {rest.missingIngredients.map((m) => m.name).join(', ')}
                    </p>
                  )}
                  <MacroBadges macros={recipe} />
                </li>
              ),
            )}
          </ul>
        </DataState>
      </section>
    </>
  );
}
