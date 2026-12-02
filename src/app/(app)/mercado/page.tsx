'use client';

import { Minus, Plus, ShoppingBasket, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { MeasureToggle } from '@/components/recipes/MeasureToggle';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { TextField } from '@/components/ui/TextField';
import { buildQuery, type RecipeDetail } from '@/lib/catalog';
import { formatLineAmount, type MeasureSystem } from '@/lib/cups';
import { ingredientEmoji } from '@/lib/ingredient-visuals';
import { buildMarketList } from '@/lib/market';
import { authRequest } from '@/stores/auth-store';
import { useRecipesStore } from '@/stores/catalog-stores';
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
  const recipes = useRecipesStore();
  const { load: loadFridge } = fridge;
  const { load: loadRecipes } = recipes;

  const [search, setSearch] = useState('');
  const [measure, setMeasure] = useState<MeasureSystem>('g');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadFridge();
  }, [loadFridge]);

  useEffect(() => {
    // Sin texto no se lista el catálogo entero: se busca por nombre
    if (search.trim()) void loadRecipes(buildQuery({ search: search.trim() }));
  }, [search, loadRecipes]);

  const addRecipe = async (id: string) => {
    setError(null);
    try {
      market.add(await authRequest<RecipeDetail>(`/recipes/${id}`));
      setSearch('');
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
  const have = items.filter((item) => item.inFridge);
  const chosen = new Set(market.picks.map((pick) => pick.recipeId));
  const results = search.trim()
    ? recipes.items.filter((recipe) => !chosen.has(recipe.id)).slice(0, 8)
    : [];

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
        <TextField
          label="Buscar una receta para agregar"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {results.length > 0 && (
          <ul className="flex flex-col divide-y divide-border rounded-card border border-border bg-card">
            {results.map((recipe) => (
              <li key={recipe.id} className="flex items-center gap-3 p-3">
                <span className="flex-1 break-words">{recipe.name}</span>
                <button
                  type="button"
                  aria-label={`Agregar ${recipe.name} al mercado`}
                  onClick={() => void addRecipe(recipe.id)}
                  className="grid size-11 place-items-center rounded-full bg-primary text-on-primary"
                >
                  <Plus aria-hidden className="size-5" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {market.picks.length === 0 ? (
          <EmptyState
            icon={ShoppingBasket}
            title="Aún no eliges recetas"
            description="Busca una receta arriba y agrégala: tu lista de compras se arma sola."
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {market.picks.map((pick) => (
              <li
                key={pick.recipeId}
                className="flex flex-wrap items-center gap-3 rounded-card border border-border bg-card p-4"
              >
                <span className="min-w-0 flex-1 font-semibold break-words">
                  {pick.name}
                </span>
                <button
                  type="button"
                  aria-label={`Quitar ${pick.name} del mercado`}
                  onClick={() => market.remove(pick.recipeId)}
                  className="grid size-11 place-items-center rounded-full border border-border"
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </li>
            ))}
          </ul>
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
            <ul className="divide-y divide-border rounded-card border border-border bg-card">
              {toBuy.map((item) => {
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
