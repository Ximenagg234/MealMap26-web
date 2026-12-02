import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RecipeDetail } from '@/lib/catalog';
import { toPick, type MarketPick } from '@/lib/market';
import { MAX_SERVINGS, MIN_SERVINGS } from '@/lib/recipe-scaling';

type MarketState = {
  picks: MarketPick[];
  // Líneas ya compradas, por ingrediente y unidad
  bought: string[];
  add: (recipe: RecipeDetail) => void;
  remove: (recipeId: string) => void;
  setServings: (recipeId: string, servings: number) => void;
  toggleBought: (key: string) => void;
  clear: () => void;
};

export const MARKET_STORAGE_KEY = 'mealmap-market';

// El mercado libre: las recetas que la persona quiere cocinar y lo que ya compró. Vive en
// el navegador porque es una lista de trabajo de este dispositivo, no parte de un plan.
export const useMarketStore = create<MarketState>()(
  persist(
    (set) => ({
      picks: [],
      bought: [],

      add: (recipe) =>
        set((state) =>
          state.picks.some((pick) => pick.recipeId === recipe.id)
            ? state
            : { picks: [...state.picks, toPick(recipe)] },
        ),

      remove: (recipeId) =>
        set((state) => ({
          picks: state.picks.filter((pick) => pick.recipeId !== recipeId),
        })),

      setServings: (recipeId, servings) =>
        set((state) => ({
          picks: state.picks.map((pick) =>
            pick.recipeId === recipeId
              ? {
                  ...pick,
                  servings: Math.min(
                    MAX_SERVINGS,
                    Math.max(MIN_SERVINGS, servings),
                  ),
                }
              : pick,
          ),
        })),

      toggleBought: (key) =>
        set((state) => ({
          bought: state.bought.includes(key)
            ? state.bought.filter((item) => item !== key)
            : [...state.bought, key],
        })),

      clear: () => set({ picks: [], bought: [] }),
    }),
    { name: MARKET_STORAGE_KEY },
  ),
);
