import { create } from 'zustand';
import { ApiError } from '@/lib/api';
import type { WeeklyPlan } from '@/lib/meal-plan';
import { authRequest } from './auth-store';
import { errorMessage, type Status } from './create-resource-store';

type MealPlanState = {
  plan: WeeklyPlan | null;
  status: Status;
  error: string | null;
  load: () => Promise<void>;
  generate: () => Promise<void>;
};

// El plan de la semana actual del usuario. "Sin plan" (plan en null y estado listo) no es un error
export const useMealPlanStore = create<MealPlanState>()((set) => ({
  plan: null,
  status: 'idle',
  error: null,

  async load() {
    // Se olvida el plan anterior para no mostrar el de otra cuenta mientras llega el nuevo
    set({ plan: null, status: 'loading', error: null });
    try {
      const plan = await authRequest<WeeklyPlan>('/meal-plan');
      set({ plan, status: 'ready' });
    } catch (error) {
      // La API responde 404 cuando todavía no hay plan para la semana
      if (error instanceof ApiError && error.status === 404) {
        set({ status: 'ready' });
      } else {
        set({ status: 'error', error: errorMessage(error) });
      }
    }
  },

  // Reemplaza el plan de la semana; el error se lanza para que la pantalla lo muestre
  async generate() {
    const plan = await authRequest<WeeklyPlan>('/meal-plan/generate', {
      method: 'POST',
    });
    set({ plan, status: 'ready', error: null });
  },
}));
