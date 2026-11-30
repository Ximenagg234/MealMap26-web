'use client';

import { useState } from 'react';
import { CategoryForm } from '@/components/admin/CategoryForm';
import { CrudPanel } from '@/components/admin/CrudPanel';
import { IngredientForm } from '@/components/admin/IngredientForm';
import { RecipeForm } from '@/components/admin/RecipeForm';
import { PageHeader } from '@/components/ui/PageHeader';
import { formatNumber } from '@/lib/catalog';
import {
  useCategoriesStore,
  useIngredientsStore,
  useRecipesStore,
} from '@/stores/catalog-stores';

const TABS = ['Categorías', 'Ingredientes', 'Recetas'] as const;
type Tab = (typeof TABS)[number];

export default function CatalogAdminPage() {
  const [tab, setTab] = useState<Tab>('Categorías');

  return (
    <>
      <PageHeader
        title="Catálogo"
        description="Categorías, ingredientes y recetas"
      />
      <div
        role="tablist"
        aria-label="Secciones del catálogo"
        className="flex gap-2 overflow-x-auto"
      >
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            id={`tab-${name}`}
            aria-selected={tab === name}
            aria-controls="panel"
            className={`min-h-11 rounded-full px-5 font-semibold transition duration-200 ${
              tab === name
                ? 'bg-primary text-on-primary'
                : 'border border-border bg-card hover:bg-soft'
            }`}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="panel" aria-labelledby={`tab-${tab}`}>
        {tab === 'Categorías' && (
          <CrudPanel
            store={useCategoriesStore}
            singular="categoría"
            plural="categorías"
            feminine
            Form={CategoryForm}
          />
        )}
        {tab === 'Ingredientes' && (
          <CrudPanel
            store={useIngredientsStore}
            singular="ingrediente"
            plural="ingredientes"
            detail={(item) =>
              `${formatNumber(item.caloriesPer100g)} kcal por 100 g`
            }
            Form={IngredientForm}
          />
        )}
        {tab === 'Recetas' && (
          <CrudPanel
            store={useRecipesStore}
            singular="receta"
            plural="recetas"
            feminine
            detail={(item) =>
              `${item.category.name} · ${item.prepTimeMinutes} min`
            }
            Form={RecipeForm}
          />
        )}
      </div>
    </>
  );
}
