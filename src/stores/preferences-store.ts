import { create } from 'zustand';
import {
  EMPTY_PREFERENCES,
  type Preferences,
  type PreferencesInput,
} from '@/lib/preferences';
import { authRequest } from './auth-store';
import { errorMessage, type Status } from './create-resource-store';

type PreferencesState = {
  preferences: Preferences;
  status: Status;
  error: string | null;
  load: () => Promise<void>;
  save: (input: PreferencesInput) => Promise<void>;
};

// Las restricciones alimentarias de la persona con sesión
export const usePreferencesStore = create<PreferencesState>()((set) => ({
  preferences: EMPTY_PREFERENCES,
  status: 'idle',
  error: null,

  async load() {
    // Se olvidan las anteriores para no mostrar las de otra cuenta mientras llegan las nuevas
    set({ preferences: EMPTY_PREFERENCES, status: 'loading', error: null });
    try {
      const preferences = await authRequest<Preferences>(
        '/users/me/preferences',
      );
      set({ preferences, status: 'ready' });
    } catch (error) {
      set({ status: 'error', error: errorMessage(error) });
    }
  },

  // El error se lanza para que el formulario lo muestre sin perder lo elegido
  async save(input) {
    const preferences = await authRequest<Preferences>(
      '/users/me/preferences',
      { method: 'PATCH', body: input },
    );
    set({ preferences, status: 'ready', error: null });
  },
}));
