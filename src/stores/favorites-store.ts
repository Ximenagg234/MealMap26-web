import { create } from 'zustand';
import { authRequest, useAuthStore } from './auth-store';
import { errorMessage } from './create-resource-store';

type FavoritesState = {
  ids: string[];
  loaded: boolean;
  error: string | null;
  load: () => Promise<void>;
  toggle: (id: string) => Promise<void>;
};

export const useFavoritesStore = create<FavoritesState>()((set, get) => ({
  ids: [],
  loaded: false,
  error: null,

  async load() {
    if (get().loaded) return;
    set({ loaded: true, error: null });
    try {
      set({ ids: await authRequest<string[]>('/favorites') });
    } catch {
      // Sin corazones por ahora: se vuelve a pedir la próxima vez
      set({ loaded: false });
    }
  },

  // El corazón cambia al instante y vuelve atrás si el servidor no lo acepta
  async toggle(id) {
    const before = get().ids;
    const marked = before.includes(id);
    set({
      ids: marked ? before.filter((item) => item !== id) : [...before, id],
      error: null,
    });
    try {
      await authRequest(`/favorites/${id}`, {
        method: marked ? 'DELETE' : 'PUT',
      });
    } catch (error) {
      set({ ids: before, error: errorMessage(error) });
    }
  },
}));

useAuthStore.subscribe((state, previous) => {
  if (previous.token !== state.token) {
    useFavoritesStore.setState(useFavoritesStore.getInitialState(), true);
  }
});
