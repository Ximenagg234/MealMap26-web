'use client';

import { SearchX } from 'lucide-react';
import { useEffect } from 'react';
import { RecipeCard } from '@/components/recipes/RecipeCard';
import {
  RecipeFilters,
  type RecipeFilterValues,
} from '@/components/recipes/RecipeFilters';
import { DataState } from '@/components/ui/DataState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { buildQuery } from '@/lib/catalog';
import { usePagination } from '@/lib/pagination';
import { useCategoriesStore, useRecipesStore } from '@/stores/catalog-stores';

export default function RecipesPage() {
  const { items, status, error, load } = useRecipesStore();
  const categories = useCategoriesStore((state) => state.items);
  const loadCategories = useCategoriesStore((state) => state.load);
  const { page, totalPages, setPage, pageItems } = usePagination(items);

  useEffect(() => {
    void load('');
    void loadCategories('');
  }, [load, loadCategories]);

  const apply = (values: RecipeFilterValues) => {
    setPage(1);
    void load(buildQuery({ ...values }));
  };

  return (
    <>
      <PageHeader
        title="Recetas"
        description="Explora el catálogo y filtra por lo que necesitas"
      />
      <RecipeFilters categories={categories} onApply={apply} />
      <DataState
        status={status}
        error={error}
        isEmpty={items.length === 0}
        emptyTitle="No encontramos recetas"
        emptyIcon={SearchX}
        emptyDescription="Prueba con otros filtros."
        onRetry={() => void load()}
      >
        <ul className="grid gap-3 sm:grid-cols-2">
          {pageItems.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </ul>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </DataState>
    </>
  );
}
