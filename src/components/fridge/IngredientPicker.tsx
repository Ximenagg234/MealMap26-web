'use client';

import { Check, Search } from 'lucide-react';
import { useState } from 'react';
import {
  INGREDIENT_TYPE_LABELS,
  INGREDIENT_TYPES,
  type Ingredient,
  type IngredientType,
} from '@/lib/catalog';
import { ingredientEmoji, normalize } from '@/lib/ingredient-visuals';

type Filter = 'todos' | 'mi-nevera' | IngredientType;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'mi-nevera', label: 'Mi nevera' },
  ...INGREDIENT_TYPES.map((type) => ({
    value: type,
    label: INGREDIENT_TYPE_LABELS[type],
  })),
];

type Props = {
  ingredients: Ingredient[];
  selectedIds: Set<string>;
  disabled: boolean;
  onToggle: (ingredient: Ingredient) => void;
};

// Cuadrícula de tarjetas: tocar una agrega o quita el ingrediente de la nevera
export function IngredientPicker({
  ingredients,
  selectedIds,
  disabled,
  onToggle,
}: Props) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('todos');

  const query = normalize(search.trim());
  const visible = ingredients.filter((ingredient) => {
    if (!normalize(ingredient.name).includes(query)) return false;
    if (filter === 'todos') return true;
    if (filter === 'mi-nevera') return selectedIds.has(ingredient.id);
    return ingredient.type === filter;
  });

  return (
    <div className="flex flex-col gap-4">
      <label className="relative block">
        <span className="sr-only">Buscar alimento</span>
        <Search
          aria-hidden
          className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          value={search}
          placeholder="Buscar alimento"
          onChange={(event) => setSearch(event.target.value)}
          className="h-13 w-full rounded-button border border-border bg-card pr-4 pl-12 text-base text-text placeholder:text-muted"
        />
      </label>

      <div
        role="group"
        aria-label="Filtrar por tipo"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition duration-200 ${
              filter === value
                ? 'bg-primary text-on-primary'
                : 'border border-border bg-card hover:bg-soft'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p role="status" className="py-6 text-center text-muted">
          No encontramos alimentos con ese filtro.
        </p>
      ) : (
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {visible.map((ingredient) => {
            const selected = selectedIds.has(ingredient.id);
            return (
              <li key={ingredient.id}>
                <button
                  type="button"
                  aria-pressed={selected}
                  disabled={disabled}
                  onClick={() => onToggle(ingredient)}
                  className={`relative flex h-full w-full flex-col items-center gap-2 rounded-card border-2 p-3 text-center shadow-soft transition duration-200 disabled:opacity-60 ${
                    selected
                      ? 'border-focus bg-soft'
                      : 'border-transparent bg-card hover:bg-soft'
                  }`}
                >
                  {selected && (
                    <span
                      aria-hidden
                      className="absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-primary text-on-primary"
                    >
                      <Check className="size-3" />
                    </span>
                  )}
                  <span aria-hidden className="text-4xl leading-none">
                    {ingredientEmoji(ingredient.name)}
                  </span>
                  <span className="text-sm font-semibold break-words">
                    {ingredient.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
