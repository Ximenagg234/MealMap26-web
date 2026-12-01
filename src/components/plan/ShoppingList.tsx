'use client';

import { ShoppingBasket } from 'lucide-react';
import { useEffect } from 'react';
import { DataState } from '@/components/ui/DataState';
import { useShoppingListStore } from '@/stores/shopping-list-store';

// La lista de compras de la semana: una línea por ingrediente, con el texto que entrega la API
export function ShoppingList() {
  const { items, status, error, load } = useShoppingListStore();

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <DataState
      status={status}
      error={error}
      isEmpty={items.length === 0}
      emptyTitle="Tu lista está vacía"
      emptyDescription="Cuando tengas un plan, aquí verás qué comprar para cumplirlo."
      onRetry={() => void load()}
    >
      <ul className="flex flex-col gap-3">
        {items.map(({ ingredientId, label }) => (
          <li
            key={ingredientId}
            className="flex items-center gap-3 rounded-card bg-card p-4 shadow-soft"
          >
            <ShoppingBasket
              aria-hidden
              className="size-5 shrink-0 text-muted"
            />
            <span className="font-semibold break-words">{label}</span>
          </li>
        ))}
      </ul>
    </DataState>
  );
}
