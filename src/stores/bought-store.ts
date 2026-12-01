import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type BoughtState = {
  // Ingredientes ya comprados, por cuenta y semana: la clave es "idUsuario:lunesDeLaSemana"
  bought: Record<string, string[]>;
  toggle: (key: string, ingredientId: string) => void;
};

// Lo que el usuario va marcando en la lista de compras; se guarda en el navegador porque la API no lo conoce
export const useBoughtStore = create<BoughtState>()(
  persist(
    (set) => ({
      bought: {},

      toggle(key, ingredientId) {
        set((state) => {
          const current = state.bought[key] ?? [];
          const next = current.includes(ingredientId)
            ? current.filter((id) => id !== ingredientId)
            : [...current, ingredientId];
          return { bought: { ...state.bought, [key]: next } };
        });
      },
    }),
    { name: 'mealmap-bought' },
  ),
);
