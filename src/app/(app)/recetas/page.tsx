'use client';

import { SearchX } from 'lucide-react';
import { Heart } from 'lucide-react';
import { useCallback, useEffect } from 'react';
import { OriginFilter } from '@/components/recipes/OriginFilter';
import { RecipeCard } from '@/components/recipes/RecipeCard';
import {
  filtersFromPreferences,
  NO_FILTERS,
  RecipeFilters,
  type RecipeFilterValues,
} from '@/components/recipes/RecipeFilters';
import { Alert } from '@/components/ui/Alert';
import { DataState } from '@/components/ui/DataState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { buildQuery } from '@/lib/catalog';
import { usePagination } from '@/lib/pagination';
import { countOrigins, originOf } from '@/lib/recipe-origin';
import { useAuthStore } from '@/stores/auth-store';
import { useCategoriesStore, useRecipesStore } from '@/stores/catalog-stores';
import { useFavoritesStore } from '@/stores/favorites-store';
import { usePreferencesStore } from '@/stores/preferences-store';
import { useRecipeListStore } from '@/stores/recipe-list-store';

// El catálogo es grande: más recetas por página que en el resto de listas
const RECIPES_PAGE_SIZE = 12;

const setPage = (page: number) => useRecipeListStore.setState({ page });

const queryFor = (values: RecipeFilterValues) =>
  buildQuery({
    ...values,
    excludeAllergens: values.excludeAllergens.join(','),
  });

export default function RecipesPage() {
  const { items, status, error, load } = useRecipesStore();
  const categories = useCategoriesStore((state) => state.items);
  const loadCategories = useCategoriesStore((state) => state.load);
  const saved = useRecipeListStore();
  const chosenOrigin = saved.origin;
  const origins = countOrigins(items.map((recipe) => recipe.name));
  // Si los otros filtros dejan sin recetas el origen elegido, se muestran todas
  const origin = origins.some(([name]) => name === chosenOrigin)
    ? chosenOrigin
    : null;
  const favorites = useFavoritesStore();
  const ofOrigin =
    origin === null
      ? items
      : items.filter((recipe) => originOf(recipe.name) === origin);
  const shown = saved.favoritesOnly
    ? ofOrigin.filter((recipe) => favorites.ids.includes(recipe.id))
    : ofOrigin;
  const { page, totalPages, pageItems } = usePagination(
    shown,
    RECIPES_PAGE_SIZE,
    [saved.page, setPage],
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

  // Si cambiaron las restricciones guardadas, lo filtrado antes ya no vale
  const base = JSON.stringify(initial);
  const kept = saved.base === base ? saved.filters : null;

  const apply = useCallback(
    (values: RecipeFilterValues) => {
      useRecipeListStore.setState({
        filters: values,
        base,
        page: 1,
        scroll: 0,
      });
      void load(queryFor(values));
    },
    [load, base],
  );

  const { load: loadFavorites } = favorites;
  useEffect(() => {
    void loadFavorites();
  }, [loadFavorites]);

  useEffect(() => {
    void loadCategories('');
  }, [loadCategories]);

  useEffect(() => {
    if (!preferencesSettled) return;
    if (!kept) {
      useRecipeListStore.setState({
        filters: initial,
        base,
        page: 1,
        scroll: 0,
      });
    }
    const { scroll } = useRecipeListStore.getState();
    void load(queryFor(kept ?? initial)).then(() => {
      // La posición se recupera cuando las tarjetas ya están pintadas
      if (scroll > 0) requestAnimationFrame(() => window.scrollTo(0, scroll));
    });
    // Solo cuando las restricciones terminan de llegar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferencesSettled]);

  // La posición se anota al tocar algo, antes de que la navegación suba la pantalla
  useEffect(() => {
    if (status !== 'ready') return;
    const remember = () =>
      useRecipeListStore.setState({ scroll: window.scrollY });
    document.addEventListener('click', remember, true);
    return () => document.removeEventListener('click', remember, true);
  }, [status]);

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
          onChange={(value) =>
            useRecipeListStore.setState({ origin: value, page: 1 })
          }
        />
      )}
      <RecipeFilters
        key={preferencesSettled ? 'listo' : 'esperando'}
        categories={categories}
        initial={initial}
        applied={kept ?? undefined}
        onApply={apply}
      />
      <button
        type="button"
        aria-pressed={saved.favoritesOnly}
        onClick={() =>
          useRecipeListStore.setState({
            favoritesOnly: !saved.favoritesOnly,
            page: 1,
          })
        }
        className="flex min-h-11 items-center gap-2 self-start rounded-full border border-border bg-card px-4 text-sm font-semibold aria-pressed:border-focus aria-pressed:bg-soft"
      >
        <Heart aria-hidden className="size-4 text-danger" />
        Favoritas ({favorites.ids.length})
      </button>
      {favorites.error && <Alert message={favorites.error} />}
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
