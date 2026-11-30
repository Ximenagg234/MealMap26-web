'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import type { Category } from '@/lib/catalog';

export type RecipeFilterValues = {
  search: string;
  categoryId: string;
  maxPrepTime: string;
  maxCalories: string;
  minProtein: string;
};

const NO_FILTERS: RecipeFilterValues = {
  search: '',
  categoryId: '',
  maxPrepTime: '',
  maxCalories: '',
  minProtein: '',
};

type Props = {
  categories: Category[];
  onApply: (values: RecipeFilterValues) => void;
};

export function RecipeFilters({ categories, onApply }: Props) {
  const [values, setValues] = useState(NO_FILTERS);

  const bind = (key: keyof RecipeFilterValues) => ({
    value: values[key],
    onChange: (event: { target: { value: string } }) =>
      setValues((current) => ({ ...current, [key]: event.target.value })),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onApply(values);
  };

  const clear = () => {
    setValues(NO_FILTERS);
    onApply(NO_FILTERS);
  };

  return (
    <form
      onSubmit={submit}
      aria-label="Filtros de recetas"
      className="grid gap-3 rounded-card bg-card p-4 shadow-soft sm:grid-cols-2"
    >
      <TextField label="Buscar por nombre" {...bind('search')} />
      <SelectField
        label="Categoría"
        placeholder="Todas"
        options={categories.map(({ id, name }) => ({ value: id, label: name }))}
        {...bind('categoryId')}
      />
      <TextField
        label="Tiempo máximo (min)"
        type="number"
        min={1}
        inputMode="numeric"
        {...bind('maxPrepTime')}
      />
      <TextField
        label="Calorías máximas por porción"
        type="number"
        min={0}
        inputMode="numeric"
        {...bind('maxCalories')}
      />
      <TextField
        label="Proteína mínima por porción (g)"
        type="number"
        min={0}
        inputMode="numeric"
        {...bind('minProtein')}
      />
      <div className="flex flex-col justify-end gap-2 sm:flex-row">
        <Button type="submit">Filtrar</Button>
        <Button type="button" variant="secondary" onClick={clear}>
          Limpiar
        </Button>
      </div>
    </form>
  );
}
