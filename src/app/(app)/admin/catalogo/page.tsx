'use client';

import { useState } from 'react';
import { CategoryForm } from '@/components/admin/CategoryForm';
import { CrudPanel } from '@/components/admin/CrudPanel';
import { IngredientForm } from '@/components/admin/IngredientForm';
import { RecipeForm } from '@/components/admin/RecipeForm';
import { PageHeader } from '@/components/ui/PageHeader';
import { TabBar, tabId } from '@/components/ui/TabBar';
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
      <TabBar
        label="Secciones del catálogo"
        tabs={TABS}
        selected={tab}
        onSelect={setTab}
      />

      <div role="tabpanel" id="panel" aria-labelledby={tabId(tab)}>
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
