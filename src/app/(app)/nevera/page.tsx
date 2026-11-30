'use client';

import { Plus, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { MacroBadges } from '@/components/recipes/MacroBadges';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { DataState } from '@/components/ui/DataState';
import { Notice } from '@/components/ui/Notice';
import { PageHeader } from '@/components/ui/PageHeader';
import { SelectField } from '@/components/ui/SelectField';
import { useIngredientsStore } from '@/stores/catalog-stores';
import { errorMessage } from '@/stores/create-resource-store';
import { useFridgeStore } from '@/stores/fridge-store';

const MISSING_OPTIONS = [0, 1, 2, 3, 4, 5].map((count) => ({
  value: String(count),
  label: count === 0 ? 'Ninguno (la puedo preparar ya)' : `Hasta ${count}`,
}));

export default function FridgePage() {
  const fridge = useFridgeStore();
  const ingredients = useIngredientsStore((state) => state.items);
  const loadIngredients = useIngredientsStore((state) => state.load);
  const { load, loadSuggestions } = fridge;

  const [selected, setSelected] = useState('');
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
  const available = ingredients
    .filter((ingredient) => !inFridge.has(ingredient.id))
    .map(({ id, name }) => ({ value: id, label: name }));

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

  const add = async () => {
    await act(() => fridge.add(selected), 'Ingrediente agregado a tu nevera');
    setSelected('');
  };

  return (
    <>
      <PageHeader
        title="Nevera"
        description="Tus ingredientes y qué cocinar con ellos"
      />
      {message && <Notice message={message} />}
      {error && <Alert message={error} />}

      <section aria-labelledby="agregar" className="flex flex-col gap-3">
        <h2 id="agregar" className="font-semibold">
          Agregar ingrediente
        </h2>
        <SelectField
          label="Ingrediente"
          placeholder="Elige un ingrediente"
          options={available}
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
        />
        <Button disabled={!selected} loading={busy} onClick={add}>
          <Plus aria-hidden className="size-5" />
          Agregar a la nevera
        </Button>
      </section>

      <section aria-labelledby="contenido" className="flex flex-col gap-3">
        <h2 id="contenido" className="font-semibold">
          En tu nevera
        </h2>
        <DataState
          status={fridge.status}
          error={fridge.error}
          isEmpty={fridge.items.length === 0}
          emptyTitle="Tu nevera está vacía"
          emptyDescription="Agrega ingredientes para recibir sugerencias."
          onRetry={() => void load()}
        >
          <ul className="flex flex-wrap gap-2">
            {fridge.items.map((item) => (
              <li
                key={item.ingredientId}
                className="flex items-center gap-1 rounded-full bg-soft py-1 pr-1 pl-4"
              >
                {item.name}
                <button
                  type="button"
                  aria-label={`Quitar ${item.name}`}
                  className="grid size-9 place-items-center rounded-full hover:bg-card"
                  onClick={() =>
                    act(
                      () => fridge.remove(item.ingredientId),
                      `${item.name} salió de tu nevera`,
                    )
                  }
                >
                  <X aria-hidden className="size-4" />
                </button>
              </li>
            ))}
          </ul>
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
                  <Link
                    href={`/recetas/${recipe.id}`}
                    className="text-lg font-semibold underline-offset-4 hover:underline"
                  >
                    {recipe.name}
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
