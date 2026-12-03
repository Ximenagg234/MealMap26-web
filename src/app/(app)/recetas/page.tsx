'use client';

import { SearchX } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { OriginFilter } from '@/components/recipes/OriginFilter';
import { RecipeCard } from '@/components/recipes/RecipeCard';
import {
  filtersFromPreferences,
  NO_FILTERS,
  RecipeFilters,
  type RecipeFilterValues,
} from '@/components/recipes/RecipeFilters';
import { DataState } from '@/components/ui/DataState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { buildQuery } from '@/lib/catalog';
import { usePagination } from '@/lib/pagination';
import { countOrigins, originOf } from '@/lib/recipe-origin';
import { useAuthStore } from '@/stores/auth-store';
import { useCategoriesStore, useRecipesStore } from '@/stores/catalog-stores';
import { usePreferencesStore } from '@/stores/preferences-store';

// El catálogo es grande: más recetas por página que en el resto de listas
const RECIPES_PAGE_SIZE = 12;

export default function RecipesPage() {
  const { items, status, error, load } = useRecipesStore();
  const categories = useCategoriesStore((state) => state.items);
  const loadCategories = useCategoriesStore((state) => state.load);
  const [chosenOrigin, setOrigin] = useState<string | null>(null);
  const origins = countOrigins(items.map((recipe) => recipe.name));
  // Si los otros filtros dejan sin recetas el origen elegido, se muestran todas
  const origin = origins.some(([name]) => name === chosenOrigin)
    ? chosenOrigin
    : null;
  const shown =
    origin === null
      ? items
      : items.filter((recipe) => originOf(recipe.name) === origin);
  const { page, totalPages, setPage, pageItems } = usePagination(
    shown,
    RECIPES_PAGE_SIZE,
  );

  // Las personas con rol de usuario abren la lista con sus restricciones alimentarias ya aplicadas;
  // hay que esperar a que lleguen para pedir las recetas una sola vez
  const isUser = useAuthStore((state) => state.user?.role === 'USER');
  const preferences = usePreferencesStore((state) => state.preferences);
  const preferencesStatus = usePreferencesStore((state) => state.status);
  const preferencesSettled =
    !isUser || preferencesStatus === 'ready' || preferencesStatus === 'error';
  const initial =
    isUser && preferencesStatus === 'ready'
      ? filtersFromPreferences(preferences)
      : NO_FILTERS;

  const apply = useCallback(
    (values: RecipeFilterValues) => {
      setPage(1);
      void load(
        buildQuery({
          ...values,
          excludeAllergens: values.excludeAllergens.join(','),
        }),
      );
    },
    [load, setPage],
  );

  useEffect(() => {
    void loadCategories('');
  }, [loadCategories]);

  useEffect(() => {
    if (preferencesSettled) apply(initial);
    // Solo cuando las restricciones terminan de llegar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferencesSettled]);

  return (
    <>
      <PageHeader
        title="Recetas"
        description="Explora el catálogo y filtra por lo que necesitas"
      />
      {origins.length > 1 && (
        <OriginFilter
          origins={origins}
          value={origin}
          onChange={(value) => {
            setOrigin(value);
            setPage(1);
          }}
        />
      )}
      <RecipeFilters
        key={preferencesSettled ? 'listo' : 'esperando'}
        categories={categories}
        initial={initial}
        onApply={apply}
      />
      <DataState
        status={status}
        error={error}
        isEmpty={items.length === 0}
        emptyTitle="No encontramos recetas"
        emptyIcon={SearchX}
        emptyDescription="Prueba con otros filtros."
        onRetry={() => void load()}
      >
        <ul className="columns-2 gap-3 sm:columns-3">
          {pageItems.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </ul>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </DataState>
    </>
  );
}
