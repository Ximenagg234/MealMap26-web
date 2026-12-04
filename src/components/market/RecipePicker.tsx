'use client';

import { Check, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { RecipeName } from '@/components/recipes/RecipeName';
import { DataState } from '@/components/ui/DataState';
import { formatNumber, type RecipeSummary } from '@/lib/catalog';
import { normalize } from '@/lib/ingredient-visuals';
import type { MarketPick } from '@/lib/market';
import { fitsMeal, MEAL_SECTIONS, type MealId } from '@/lib/market-sections';
import { recipeLabel } from '@/lib/recipe-name';
import { useRecipesStore } from '@/stores/catalog-stores';

const PAGE = 12;

type Props = {
  picks: MarketPick[];
  onAdd: (id: string, meal: MealId) => void;
  onRemove: (id: string) => void;
};

const pill = (active: boolean) =>
  `min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition duration-200 ${
    active
      ? 'bg-primary text-on-primary'
      : 'border border-border bg-card hover:bg-soft'
  }`;

// Una tarjeta por comida; al tocarla se despliegan sus recetas para marcar las que se quieren
export function RecipePicker({ picks, onAdd, onRemove }: Props) {
  const [open, setOpen] = useState<MealId | null>(null);
  const { load } = useRecipesStore();

  const toggle = (meal: MealId) => {
    if (open === meal) return setOpen(null);
    setOpen(meal);
    void load('');
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-5 gap-2">
        {MEAL_SECTIONS.map(({ id, label, emoji }) => {
          const count = picks.filter((pick) => pick.meal === id).length;
          return (
            <button
              key={id}
              type="button"
              aria-expanded={open === id}
              onClick={() => toggle(id)}
              className={`flex flex-col items-center gap-1 rounded-button border-2 px-0.5 py-2 text-center shadow-soft transition duration-200 ${
                open === id
                  ? 'border-focus bg-soft'
                  : 'border-transparent bg-card hover:bg-soft'
              }`}
            >
              <span aria-hidden className="text-2xl leading-none">
                {emoji}
              </span>
              <span className="text-[0.65rem] font-semibold whitespace-nowrap sm:text-xs">
                {id === 'pastry' ? 'Dulces' : label}
              </span>
              <span className="sr-only">
                {count === 0
                  ? 'Elegir recetas'
                  : `${count} ${count === 1 ? 'elegida' : 'elegidas'}`}
              </span>
            </button>
          );
        })}
      </div>
      {open && (
        <SectionRecipes
          key={open}
          meal={open}
          picks={picks}
          onAdd={onAdd}
          onRemove={onRemove}
        />
      )}
    </div>
  );
}

function SectionRecipes({
  meal,
  picks,
  onAdd,
  onRemove,
}: Props & { meal: MealId }) {
  const recipes = useRecipesStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);

  const section = MEAL_SECTIONS.find((item) => item.id === meal)!;
  const inSection = recipes.items.filter((recipe: RecipeSummary) =>
    fitsMeal(recipe.category.name, meal),
  );
  const categories = [
    ...new Set(inSection.map((recipe) => recipe.category.name)),
  ].sort((a, b) => a.localeCompare(b, 'es'));
  const query = normalize(search.trim());
  const visible = inSection.filter(
    (recipe) =>
      normalize(recipe.name).includes(query) &&
      (category === null || recipe.category.name === category),
  );
  const chosen = new Set(picks.map((pick) => pick.recipeId));

  const choose = (value: string | null) => {
    setCategory(value);
    setLimit(PAGE);
  };

  return (
    <div
      role="region"
      aria-label={`Recetas de ${section.label}`}
      className="flex animate-empty-state-in flex-col gap-3 rounded-card bg-card p-4 shadow-soft"
    >
      <label className="relative block">
        <span className="sr-only">{`Buscar en ${section.label}`}</span>
        <Search
          aria-hidden
          className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          value={search}
          placeholder={`Buscar en ${section.label.toLowerCase()}`}
          onChange={(event) => {
            setSearch(event.target.value);
            setLimit(PAGE);
          }}
          className="h-13 w-full rounded-button border border-border bg-card pr-4 pl-12 text-base text-text placeholder:text-muted"
        />
      </label>
      <DataState
        status={recipes.status}
        error={recipes.error}
        isEmpty={visible.length === 0}
        emptyContent={
          <p role="status" className="py-6 text-center text-muted">
            No encontramos recetas con ese filtro.
          </p>
        }
        onRetry={() => void recipes.load('')}
      >
        {categories.length > 1 && (
          <div
            role="group"
            aria-label="Filtrar por categoría"
            className="flex gap-2 overflow-x-auto pb-1"
          >
            {[null, ...categories].map((value) => (
              <button
                key={value ?? 'todas'}
                type="button"
                aria-pressed={category === value}
                onClick={() => choose(value)}
                className={pill(category === value)}
              >
                {value ?? 'Todas'}
              </button>
            ))}
          </div>
        )}
        <ul className="flex flex-col divide-y divide-border">
          {visible.slice(0, limit).map((recipe) => {
            const added = chosen.has(recipe.id);
            const label = recipeLabel(recipe.name);
            return (
              <li key={recipe.id} className="flex items-center gap-3 py-3">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-semibold break-words">
                    <RecipeName name={recipe.name} />
                  </span>
                  <span className="text-sm text-muted tabular-nums">
                    {`${recipe.prepTimeMinutes} min · ${formatNumber(recipe.calories)} kcal`}
                  </span>
                </span>
                <button
                  type="button"
                  aria-pressed={added}
                  aria-label={`${added ? 'Quitar' : 'Agregar'} ${label} ${added ? 'del' : 'al'} mercado`}
                  onClick={() =>
                    added ? onRemove(recipe.id) : onAdd(recipe.id, meal)
                  }
                  className={`grid size-11 shrink-0 place-items-center rounded-full ${
                    added
                      ? 'border-2 border-focus bg-soft text-focus'
                      : 'bg-primary text-on-primary'
                  }`}
                >
                  {added ? (
                    <Check aria-hidden className="size-5" />
                  ) : (
                    <Plus aria-hidden className="size-5" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        {visible.length > limit && (
          <button
            type="button"
            onClick={() => setLimit(limit + PAGE)}
            className="min-h-11 self-center rounded-full border border-border px-5 font-semibold hover:bg-soft"
          >
            {`Ver más (${visible.length - limit})`}
          </button>
        )}
      </DataState>
    </div>
  );
}
