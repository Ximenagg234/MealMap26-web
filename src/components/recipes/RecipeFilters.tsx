'use client';

import { Search, SlidersHorizontal } from 'lucide-react';
import { useCallback, useState, type FormEvent } from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import type { PreferencesInput } from '@/lib/preferences';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import {
  ALLERGEN_LABELS,
  ALLERGENS,
  type Allergen,
  type Category,
} from '@/lib/catalog';

export type RecipeFilterValues = {
  search: string;
  categoryId: string;
  maxPrepTime: string;
  maxCalories: string;
  minProtein: string;
  // VEGETARIAN o VEGAN; vacío no filtra
  diet: string;
  excludeAllergens: Allergen[];
};

export const NO_FILTERS: RecipeFilterValues = {
  search: '',
  categoryId: '',
  maxPrepTime: '',
  maxCalories: '',
  minProtein: '',
  diet: '',
  excludeAllergens: [],
};

// Los filtros con los que se abre la lista: las restricciones guardadas de la persona
export function filtersFromPreferences(
  preferences: PreferencesInput,
): RecipeFilterValues {
  return {
    ...NO_FILTERS,
    diet:
      preferences.dietPreference === 'OMNIVORE'
        ? ''
        : preferences.dietPreference,
    excludeAllergens: preferences.avoidedAllergens,
  };
}

type Props = {
  categories: Category[];
  // Con qué valores se abre el formulario y a cuáles vuelve "Limpiar"
  initial?: RecipeFilterValues;
  // Lo que ya estaba filtrado al volver a la lista
  applied?: RecipeFilterValues;
  onApply: (values: RecipeFilterValues) => void;
};

export function RecipeFilters({
  categories,
  initial = NO_FILTERS,
  applied,
  onApply,
}: Props) {
  const [values, setValues] = useState(applied ?? initial);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  // Cuántos filtros de la hoja están puestos, para que se note sin abrirla
  const active =
    [
      values.categoryId,
      values.maxPrepTime,
      values.maxCalories,
      values.minProtein,
      values.diet,
    ].filter(Boolean).length + values.excludeAllergens.length;

  const bind = (
    key: Exclude<keyof RecipeFilterValues, 'excludeAllergens'>,
  ) => ({
    value: values[key],
    onChange: (event: { target: { value: string } }) =>
      setValues((current) => ({ ...current, [key]: event.target.value })),
  });

  const toggleAllergen = (allergen: Allergen) =>
    setValues((current) => ({
      ...current,
      excludeAllergens: current.excludeAllergens.includes(allergen)
        ? current.excludeAllergens.filter((item) => item !== allergen)
        : [...current.excludeAllergens, allergen],
    }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onApply(values);
    close();
  };

  const clear = () => {
    setValues(initial);
    onApply(initial);
    close();
  };

  return (
    <form
      onSubmit={submit}
      aria-label="Filtros de recetas"
      className="flex items-center gap-2"
    >
      <label className="flex min-h-13 flex-1 items-center gap-2 rounded-full border border-border bg-card px-4">
        <Search aria-hidden className="size-5 text-muted" />
        <span className="sr-only">Buscar por nombre</span>
        <input
          type="search"
          enterKeyHint="search"
          placeholder="Buscar receta"
          className="w-full min-w-0 bg-transparent text-base"
          {...bind('search')}
        />
      </label>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-13 items-center gap-2 rounded-full bg-primary px-4 font-semibold text-on-primary"
      >
        <SlidersHorizontal aria-hidden className="size-5" />
        Filtros{active > 0 && ` (${active})`}
      </button>
      <BottomSheet title="Filtros" open={open} onClose={close}>
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Categoría"
            placeholder="Todas"
            options={categories.map(({ id, name }) => ({
              value: id,
              label: name,
            }))}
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
          <SelectField
            label="Dieta"
            placeholder="Cualquiera"
            options={[
              {
                value: 'VEGETARIAN',
                label: 'Vegetariana (sin carne ni pescado)',
              },
              { value: 'VEGAN', label: 'Vegana (sin ningún producto animal)' },
            ]}
            {...bind('diet')}
          />
          <fieldset className="flex flex-col gap-2 sm:col-span-2">
            <legend className="text-sm font-semibold">
              Sin estos alérgenos
            </legend>
            <div className="flex flex-wrap gap-2">
              {ALLERGENS.map((allergen) => (
                <label
                  key={allergen}
                  className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 text-sm has-checked:border-focus has-checked:bg-soft"
                >
                  <input
                    type="checkbox"
                    className="size-4 accent-[var(--focus)]"
                    checked={values.excludeAllergens.includes(allergen)}
                    onChange={() => toggleAllergen(allergen)}
                  />
                  {ALLERGEN_LABELS[allergen]}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-col justify-end gap-2 sm:flex-row sm:col-span-2">
            <Button type="submit">Filtrar</Button>
            <Button type="button" variant="secondary" onClick={clear}>
              Limpiar
            </Button>
          </div>
        </div>
      </BottomSheet>
    </form>
  );
}
