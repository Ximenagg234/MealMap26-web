import { create } from 'zustand';
import { EMPTY_GOALS, hasAllGoals, type MacroGoals } from '@/lib/macros';
import { authRequest } from './auth-store';
import { errorMessage, type Status } from './create-resource-store';

type MacrosState = {
  goals: MacroGoals;
  status: Status;
  error: string | null;
  load: () => Promise<void>;
  save: (goals: MacroGoals) => Promise<void>;
};

// Las metas diarias del usuario con sesión
export const useMacrosStore = create<MacrosState>()((set) => ({
  goals: EMPTY_GOALS,
  status: 'idle',
  error: null,

  async load() {
    // Se olvidan las metas anteriores para no mostrar las de otra cuenta mientras llegan las nuevas
    set({ goals: EMPTY_GOALS, status: 'loading', error: null });
    try {
      const goals = await authRequest<MacroGoals>('/users/me/macros');
      set({ goals, status: 'ready' });
    } catch (error) {
      set({ status: 'error', error: errorMessage(error) });
    }
  },

  // El error se lanza para que el formulario lo muestre sin perder lo escrito
  async save(goals) {
    const saved = await authRequest<MacroGoals>('/users/me/macros', {
      method: 'PATCH',
      body: goals,
    });
    set({ goals: saved, status: 'ready' });
  },
}));

// Solo se avisa cuando las metas ya llegaron: si no se pudieron leer, decide la API
export const selectGoalsMissing = (state: MacrosState): boolean =>
  state.status === 'ready' && !hasAllGoals(state.goals);
