import { create } from 'zustand';
import { ApiError } from '@/lib/api';
import type { ShoppingItem } from '@/lib/meal-plan';
import { authRequest } from './auth-store';
import { errorMessage, type Status } from './create-resource-store';

type ShoppingListState = {
  // Lunes de la semana de la lista; null mientras no hay lista
  weekStartDate: string | null;
  items: ShoppingItem[];
  status: Status;
  error: string | null;
  load: () => Promise<void>;
};

type ShoppingListResponse = { weekStartDate: string; items: ShoppingItem[] };

// Los ingredientes que hay que comprar para el plan de la semana
export const useShoppingListStore = create<ShoppingListState>()((set) => ({
  weekStartDate: null,
  items: [],
  status: 'idle',
  error: null,

  async load() {
    // Siempre se vuelve a pedir: el plan pudo cambiar desde la última vez
    set({ weekStartDate: null, items: [], status: 'loading', error: null });
    try {
      const { weekStartDate, items } = await authRequest<ShoppingListResponse>(
        '/meal-plan/shopping-list',
      );
      set({ weekStartDate, items, status: 'ready' });
    } catch (error) {
      // La API responde 404 cuando no hay plan: no hay nada que comprar, y no es un error
      if (error instanceof ApiError && error.status === 404) {
        set({ status: 'ready' });
      } else {
        set({ status: 'error', error: errorMessage(error) });
      }
    }
  },
}));
