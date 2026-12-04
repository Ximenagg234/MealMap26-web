import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { RecipeFilterValues } from '@/components/recipes/RecipeFilters';
import { useAuthStore } from './auth-store';

type RecipeListState = {
  // null mientras no se haya filtrado nada
  filters: RecipeFilterValues | null;
  // Valores de partida con los que se eligieron esos filtros
  base: string;
  origin: string | null;
  favoritesOnly: boolean;
  page: number;
  scroll: number;
};

const EMPTY: RecipeListState = {
  filters: null,
  base: '',
  origin: null,
  favoritesOnly: false,
  page: 1,
  scroll: 0,
};

// Dónde iba la persona en la lista de recetas, para devolverla ahí; dura lo que dure la pestaña
export const useRecipeListStore = create<RecipeListState>()(
  persist(() => EMPTY, {
    name: 'antojo-lista-recetas',
    storage: createJSONStorage(() => sessionStorage),
  }),
);

export function resetRecipeList() {
  useRecipeListStore.setState(EMPTY);
}

// Quien entre después no hereda la búsqueda de otra persona
useAuthStore.subscribe((state, previous) => {
  if (previous.token && !state.token) resetRecipeList();
});
