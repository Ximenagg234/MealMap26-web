'use client';

import { Check, Minus, Plus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Pagination } from '@/components/ui/Pagination';
import {
  INGREDIENT_TYPE_LABELS,
  INGREDIENT_TYPES,
  type Ingredient,
  type IngredientType,
} from '@/lib/catalog';
import { ingredientEmoji, normalize } from '@/lib/ingredient-visuals';
import { usePagination } from '@/lib/pagination';

// Cuatro filas en el celular: se ve completa sin bajar mucho
const PER_PAGE = 12;

// Cuánto se queda el ✓ después de agregar, antes de volver al estado normal
const CONFIRM_MS = 1200;

type Filter = 'todos' | 'mi-nevera' | IngredientType;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'mi-nevera', label: 'Mi nevera' },
  ...INGREDIENT_TYPES.map((type) => ({
    value: type,
    label: INGREDIENT_TYPE_LABELS[type],
  })),
];

function buttonLabel(name: string, selected: boolean, confirmed: boolean) {
  if (confirmed) return `${name} agregado a la nevera`;
  return selected
    ? `Quitar ${name} de la nevera`
    : `Agregar ${name} a la nevera`;
}

type Props = {
  ingredients: Ingredient[];
  selectedIds: Set<string>;
  disabled: boolean;
  onToggle: (ingredient: Ingredient) => void;
};

// Cuadrícula de tarjetas: el botón redondo (o la tarjeta entera) agrega o quita el ingrediente de la nevera
export function IngredientPicker({
  ingredients,
  selectedIds,
  disabled,
  onToggle,
}: Props) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('todos');
  // Lo último que se pidió agregar: si la nevera lo confirma, su botón muestra el ✓ un momento
  const [adding, setAdding] = useState<string | null>(null);
  const confirmedId =
    adding !== null && selectedIds.has(adding) ? adding : null;

  useEffect(() => {
    if (confirmedId === null) return;
    const timer = setTimeout(() => setAdding(null), CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [confirmedId]);

  const query = normalize(search.trim());
  const visible = ingredients.filter((ingredient) => {
    if (!normalize(ingredient.name).includes(query)) return false;
    if (filter === 'todos') return true;
    if (filter === 'mi-nevera') return selectedIds.has(ingredient.id);
    return ingredient.type === filter;
  });
  const { page, totalPages, setPage, pageItems } = usePagination(
    visible,
    PER_PAGE,
  );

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
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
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
            onClick={() => {
              setFilter(value);
              setPage(1);
            }}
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
          {pageItems.map((ingredient) => {
            const selected = selectedIds.has(ingredient.id);
            const confirmed = confirmedId === ingredient.id;
            return (
              <li
                key={ingredient.id}
                className={`relative flex flex-col items-center gap-2 rounded-card border-2 p-3 text-center shadow-soft transition duration-200 has-disabled:opacity-60 ${
                  selected
                    ? 'border-focus bg-soft'
                    : 'border-transparent bg-card hover:bg-soft'
                }`}
              >
                <span aria-hidden className="text-4xl leading-none">
                  {ingredientEmoji(ingredient.name)}
                </span>
                <span className="text-sm font-semibold break-words">
                  {ingredient.name}
                </span>
                {/* El ::after estira el área táctil a toda la tarjeta sin anidar botones */}
                <button
                  type="button"
                  aria-label={buttonLabel(ingredient.name, selected, confirmed)}
                  aria-disabled={confirmed || undefined}
                  disabled={disabled}
                  onClick={() => {
                    // Mientras se ve el ✓ otro toque no quita lo recién agregado
                    if (confirmed) return;
                    if (!selected) setAdding(ingredient.id);
                    onToggle(ingredient);
                  }}
                  className="mt-auto -mr-1 -mb-1 grid size-11 shrink-0 cursor-pointer place-items-center self-end after:absolute after:inset-0 after:content-[''] disabled:cursor-not-allowed"
                >
                  <span
                    aria-hidden
                    className={`grid size-8 place-items-center rounded-full ${
                      selected && !confirmed
                        ? 'border border-border bg-card text-muted'
                        : 'bg-primary text-on-primary'
                    }`}
                  >
                    {confirmed ? (
                      <Check className="animate-quick-add-pop size-4" />
                    ) : selected ? (
                      <Minus className="size-4" />
                    ) : (
                      <Plus className="size-4" />
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
