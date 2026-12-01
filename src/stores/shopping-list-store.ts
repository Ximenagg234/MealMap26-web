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
  // Fallo de la última marca de "comprado"; aparte de error para no ocultar la lista
  toggleError: string | null;
  load: () => Promise<void>;
  toggleBought: (item: ShoppingItem) => Promise<void>;
};

type ShoppingListResponse = { weekStartDate: string; items: ShoppingItem[] };

// Una línea de la lista es un ingrediente en una unidad
const isSameLine = (a: ShoppingItem, b: ShoppingItem) =>
  a.ingredientId === b.ingredientId && a.unit === b.unit;

// Los ingredientes que hay que comprar para el plan de la semana
export const useShoppingListStore = create<ShoppingListState>()((set) => ({
  weekStartDate: null,
  items: [],
  status: 'idle',
  error: null,
  toggleError: null,

  async load() {
    // Siempre se vuelve a pedir: el plan pudo cambiar desde la última vez
    set({
      weekStartDate: null,
      items: [],
      status: 'loading',
      error: null,
      toggleError: null,
    });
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

  async toggleBought(item) {
    const bought = !item.bought;
    // Se cambia una sola línea, para que un fallo no deshaga marcas de otras líneas
    const setBought = (value: boolean) =>
      set((state) => ({
        items: state.items.map((line) =>
          isSameLine(line, item) ? { ...line, bought: value } : line,
        ),
      }));

    // Optimista: la casilla responde al instante y el servidor confirma después
    set({ toggleError: null });
    setBought(bought);
    try {
      await authRequest('/meal-plan/shopping-list/bought', {
        method: 'PATCH',
        body: { ingredientId: item.ingredientId, unit: item.unit, bought },
      });
    } catch (error) {
      setBought(item.bought);
      set({ toggleError: errorMessage(error) });
    }
  },
}));
