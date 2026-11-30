import type {
  Category,
  Ingredient,
  RecipeInput,
  RecipeSummary,
} from '@/lib/catalog';
import { createResourceStore } from './create-resource-store';

export const useCategoriesStore = createResourceStore<
  Category,
  { name: string }
>('/categories');

export const useIngredientsStore = createResourceStore<
  Ingredient,
  Omit<Ingredient, 'id'>
>('/ingredients');

export const useRecipesStore = createResourceStore<RecipeSummary, RecipeInput>(
  '/recipes',
);

// Deja los tres stores como al arrancar; lo usan las pruebas entre un caso y otro
export function resetCatalogStores() {
  useCategoriesStore.setState(useCategoriesStore.getInitialState(), true);
  useIngredientsStore.setState(useIngredientsStore.getInitialState(), true);
  useRecipesStore.setState(useRecipesStore.getInitialState(), true);
}
