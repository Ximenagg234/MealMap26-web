import { create } from 'zustand';
import type { FridgeItem, Suggestion } from '@/lib/catalog';
import { buildQuery } from '@/lib/catalog';
import { authRequest } from './auth-store';
import { errorMessage, type Status } from './create-resource-store';

type FridgeState = {
  items: FridgeItem[];
  status: Status;
  error: string | null;
  suggestions: Suggestion[];
  suggestionsStatus: Status;
  suggestionsError: string | null;
  load: () => Promise<void>;
  add: (ingredientId: string) => Promise<void>;
  remove: (ingredientId: string) => Promise<void>;
  loadSuggestions: (maxMissing: number) => Promise<void>;
};

// La nevera y las recetas sugeridas del usuario
export const useFridgeStore = create<FridgeState>()((set) => ({
  items: [],
  status: 'idle',
  error: null,
  suggestions: [],
  suggestionsStatus: 'idle',
  suggestionsError: null,

  async load() {
    set({ status: 'loading', error: null });
    try {
      const items = await authRequest<FridgeItem[]>('/fridge');
      set({ items, status: 'ready' });
    } catch (error) {
      set({ status: 'error', error: errorMessage(error) });
    }
  },

  async add(ingredientId) {
    await authRequest('/fridge', { method: 'POST', body: { ingredientId } });
    const items = await authRequest<FridgeItem[]>('/fridge');
    set({ items, status: 'ready' });
  },

  async remove(ingredientId) {
    await authRequest(`/fridge/${ingredientId}`, { method: 'DELETE' });
    set((state) => ({
      items: state.items.filter((item) => item.ingredientId !== ingredientId),
    }));
  },

  async loadSuggestions(maxMissing) {
    set({ suggestionsStatus: 'loading', suggestionsError: null });
    try {
      const suggestions = await authRequest<Suggestion[]>(
        `/fridge/suggestions${buildQuery({ maxMissing })}`,
      );
      set({ suggestions, suggestionsStatus: 'ready' });
    } catch (error) {
      set({
        suggestionsStatus: 'error',
        suggestionsError: errorMessage(error),
      });
    }
  },
}));
