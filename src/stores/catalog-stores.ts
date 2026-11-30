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

export const catalogStores = [
  useCategoriesStore,
  useIngredientsStore,
  useRecipesStore,
];
