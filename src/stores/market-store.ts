import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RecipeDetail } from '@/lib/catalog';
import { toPick, type MarketPick } from '@/lib/market';
import type { MealId } from '@/lib/market-sections';

type MarketState = {
  picks: MarketPick[];
  adults: number;
  children: number;
  // Líneas ya compradas, por ingrediente y unidad
  bought: string[];
  add: (recipe: RecipeDetail, meal?: MealId) => void;
  remove: (recipeId: string) => void;
  setAdults: (adults: number) => void;
  setChildren: (children: number) => void;
  toggleBought: (key: string) => void;
  clear: () => void;
};

const MAX_DINERS = 20;

export const MARKET_STORAGE_KEY = 'mealmap-market';

// El mercado libre: las recetas que la persona quiere cocinar y lo que ya compró. Vive en
// el navegador porque es una lista de trabajo de este dispositivo, no parte de un plan.
export const useMarketStore = create<MarketState>()(
  persist(
    (set) => ({
      picks: [],
      adults: 2,
      children: 0,
      bought: [],

      add: (recipe, meal) =>
        set((state) =>
          state.picks.some((pick) => pick.recipeId === recipe.id)
            ? state
            : { picks: [...state.picks, toPick(recipe, meal)] },
        ),

      remove: (recipeId) =>
        set((state) => ({
          picks: state.picks.filter((pick) => pick.recipeId !== recipeId),
        })),

      setAdults: (adults) =>
        set({ adults: Math.min(MAX_DINERS, Math.max(1, adults)) }),

      setChildren: (children) =>
        set({ children: Math.min(MAX_DINERS, Math.max(0, children)) }),

      toggleBought: (key) =>
        set((state) => ({
          bought: state.bought.includes(key)
            ? state.bought.filter((item) => item !== key)
            : [...state.bought, key],
        })),

      clear: () => set({ picks: [], bought: [], adults: 2, children: 0 }),
    }),
    { name: MARKET_STORAGE_KEY },
  ),
);
