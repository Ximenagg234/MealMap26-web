'use client';

import { Minus, Plus, ShoppingBasket, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { RecipePicker } from '@/components/market/RecipePicker';
import { MeasureToggle } from '@/components/recipes/MeasureToggle';
import { RecipeName } from '@/components/recipes/RecipeName';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import type { RecipeDetail } from '@/lib/catalog';
import { formatLineAmount, type MeasureSystem } from '@/lib/cups';
import { ingredientEmoji } from '@/lib/ingredient-visuals';
import { buildMarketList, groupByAisle } from '@/lib/market';
import { MEAL_SECTIONS, type MealId } from '@/lib/market-sections';
import { recipeLabel } from '@/lib/recipe-name';
import { authRequest } from '@/stores/auth-store';
import { useIngredientsStore } from '@/stores/catalog-stores';
import { errorMessage } from '@/stores/create-resource-store';
import { useFridgeStore } from '@/stores/fridge-store';
import { useMarketStore } from '@/stores/market-store';

type CountProps = {
  label: string;
  value: number;
  min: number;
  onChange: (value: number) => void;
};

const countButton =
  'grid size-11 place-items-center rounded-full border border-border bg-card disabled:opacity-40';

function Count({ label, value, min, onChange }: CountProps) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      <span className="min-w-20 font-semibold">{label}</span>
      <button
        type="button"
        aria-label={`Menos ${label.toLowerCase()}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={countButton}
      >
        <Minus aria-hidden className="size-4" />
      </button>
      <span aria-live="polite" className="min-w-8 text-center font-bold">
        {value}
      </span>
      <button
        type="button"
        aria-label={`Más ${label.toLowerCase()}`}
        onClick={() => onChange(value + 1)}
        className={countButton}
      >
        <Plus aria-hidden className="size-4" />
      </button>
    </div>
  );
}

export default function MarketPage() {
  const market = useMarketStore();
  const fridge = useFridgeStore();
  const { load: loadFridge } = fridge;
  const { items: catalog, load: loadCatalog } = useIngredientsStore();

  const [measure, setMeasure] = useState<MeasureSystem>('g');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadFridge();
    void loadCatalog('');
  }, [loadFridge, loadCatalog]);

  const addRecipe = async (id: string, meal: MealId) => {
    setError(null);
    try {
      market.add(await authRequest<RecipeDetail>(`/recipes/${id}`), meal);
    } catch (cause) {
      setError(errorMessage(cause));
    }
  };

  const items = buildMarketList(
    market.picks,
    new Set(fridge.items.map((item) => item.ingredientId)),
    { adults: market.adults, children: market.children },
  );
  const toBuy = items.filter((item) => !item.inFridge);
  const done = toBuy.filter((item) => market.bought.includes(item.key)).length;
  const have = items.filter((item) => item.inFridge);
  const groups = [
    ...MEAL_SECTIONS,
    { id: undefined, label: 'Otras', emoji: '🍽️' },
  ]
    .map((section) => ({
      ...section,
      picks: market.picks.filter((pick) => pick.meal === section.id),
    }))
    .filter((group) => group.picks.length > 0);

  return (
    <>
      <PageHeader
        title="Mercado"
        description="Elige lo que quieres cocinar y arma tu lista de compras, sin plan estricto"
      />
      {error && <Alert message={error} />}

      <section aria-labelledby="comen" className="flex flex-col gap-3">
        <h2 id="comen" className="text-lg font-semibold">
          ¿Quiénes van a comer?
        </h2>
        <Count
          label="Adultos"
          value={market.adults}
          min={1}
          onChange={market.setAdults}
        />
        <Count
          label="Niños"
          value={market.children}
          min={0}
          onChange={market.setChildren}
        />
        <p className="text-sm text-muted">
          Cada niño cuenta como media porción de adulto.
        </p>
      </section>

      <section aria-labelledby="elegidas" className="flex flex-col gap-3">
        <h2 id="elegidas" className="text-lg font-semibold">
          Recetas que quiero cocinar
        </h2>
        <RecipePicker
          picks={market.picks}
          onAdd={(id, meal) => void addRecipe(id, meal)}
          onRemove={market.remove}
        />

        {market.picks.length === 0 ? (
          <EmptyState
            icon={ShoppingBasket}
            title="Aún no eliges recetas"
            description="Toca una comida arriba y marca tus recetas: la lista de compras se arma sola."
          />
        ) : (
          groups.map((group) => (
            <div key={group.label} className="flex flex-col gap-2">
              <h3 className="font-semibold">
                <span aria-hidden>{group.emoji} </span>
                {group.label}
              </h3>
              <ul className="flex flex-col gap-2">
                {group.picks.map((pick) => (
                  <li
                    key={pick.recipeId}
                    className="flex items-center gap-3 rounded-card border border-border bg-card p-4"
                  >
                    <span className="min-w-0 flex-1 font-semibold break-words">
                      <RecipeName name={pick.name} />
                    </span>
                    <button
                      type="button"
                      aria-label={`Sacar ${recipeLabel(pick.name)} de la lista`}
                      onClick={() => market.remove(pick.recipeId)}
                      className="grid size-11 shrink-0 place-items-center rounded-full border border-border"
                    >
                      <Trash2 aria-hidden className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>

      {market.picks.length > 0 && (
        <section aria-labelledby="compras" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="compras" className="text-lg font-semibold">
              Lista de compras ({toBuy.length})
            </h2>
            <MeasureToggle value={measure} onChange={setMeasure} />
          </div>
          {toBuy.length === 0 ? (
            <p className="text-muted">
              ¡Ya tienes todo en la nevera para estas recetas!
            </p>
          ) : (
            <>
              <div className="flex flex-col gap-2 rounded-card bg-card p-4 shadow-soft">
                <p className="text-sm font-semibold">
                  {done} de {toBuy.length} listos
                </p>
                <progress
                  aria-label="Avance de las compras"
                  value={done}
                  max={toBuy.length}
                  className="h-2 w-full accent-focus"
                />
              </div>
              {groupByAisle(toBuy, catalog).map((aisle) => (
                <div key={aisle.title} className="flex flex-col gap-2">
                  <h3 className="text-sm font-semibold tracking-wide text-muted uppercase">
                    {aisle.title}
                  </h3>
                  <ul className="divide-y divide-border rounded-card bg-card shadow-soft">
                    {aisle.items.map((item) => {
                      const checked = market.bought.includes(item.key);
                      const amount = formatLineAmount(
                        item.quantity,
                        item.unit,
                        item.gramsPerCup,
                        measure,
                        item.quantity,
                      );
                      return (
                        <li key={item.key}>
                          <label className="flex cursor-pointer items-center gap-3 p-4">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => market.toggleBought(item.key)}
                              aria-label={`${amount} de ${item.name}`}
                              className="size-5 shrink-0 accent-primary"
                            />
                            <span aria-hidden className="text-xl">
                              {ingredientEmoji(item.name)}
                            </span>
                            <span
                              className={`flex-1 break-words ${checked ? 'text-muted line-through' : 'font-semibold'}`}
                            >
                              {item.name}
                            </span>
                            <span className="shrink-0 font-bold tabular-nums">
                              {amount}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </>
          )}

          {have.length > 0 && (
            <>
              <h3 className="font-semibold">Ya los tienes en la nevera</h3>
              <p className="text-sm text-muted">
                {have.map((item) => item.name).join(', ')}
              </p>
            </>
          )}

          <button
            type="button"
            onClick={market.clear}
            className="min-h-11 self-start rounded-full border border-border px-4 font-semibold"
          >
            Vaciar mercado
          </button>
        </section>
      )}
    </>
  );
}
