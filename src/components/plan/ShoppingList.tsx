'use client';

import { useEffect } from 'react';
import { DataState } from '@/components/ui/DataState';
import { Notice } from '@/components/ui/Notice';
import { groupShoppingItems } from '@/lib/shopping';
import { useAuthStore } from '@/stores/auth-store';
import { useBoughtStore } from '@/stores/bought-store';
import { useShoppingListStore } from '@/stores/shopping-list-store';
import { ShoppingRow } from './ShoppingRow';

// La lista de compras de la semana: por tipo de ingrediente, con casillas para marcar lo comprado
export function ShoppingList() {
  const user = useAuthStore((state) => state.user);
  const { weekStartDate, items, status, error, load } = useShoppingListStore();
  const bought = useBoughtStore((state) => state.bought);
  const toggle = useBoughtStore((state) => state.toggle);

  useEffect(() => {
    void load();
  }, [load]);

  if (!user) return null;

  // Lo marcado se recuerda por cuenta y por semana, así que una semana nueva empieza limpia
  const key = `${user.id}:${weekStartDate}`;
  const boughtIds = bought[key] ?? [];
  const isBought = (ingredientId: string) => boughtIds.includes(ingredientId);
  const pending = items.filter(({ ingredientId }) => !isBought(ingredientId));
  const done = items.filter(({ ingredientId }) => isBought(ingredientId));

  return (
    <DataState
      status={status}
      error={error}
      isEmpty={items.length === 0}
      emptyTitle="Tu lista está vacía"
      emptyDescription="Cuando tengas un plan, aquí verás qué comprar para cumplirlo."
      onRetry={() => void load()}
    >
      <div className="flex flex-col gap-5">
        <p className="text-sm text-muted">
          {`${done.length} de ${items.length} comprados`}
        </p>
        {pending.length === 0 && (
          <Notice message="¡Listo! Ya compraste todo." />
        )}

        {groupShoppingItems(pending).map(({ group, title, items: grouped }) => (
          <section
            key={group}
            aria-labelledby={`shopping-${group}`}
            className="flex flex-col gap-2"
          >
            <h3
              id={`shopping-${group}`}
              className="text-sm font-semibold tracking-wide text-muted uppercase"
            >
              {title}
            </h3>
            <ul className="divide-y divide-border rounded-card bg-card shadow-soft">
              {grouped.map((item) => (
                <ShoppingRow
                  key={item.ingredientId}
                  item={item}
                  checked={false}
                  onToggle={() => toggle(key, item.ingredientId)}
                />
              ))}
            </ul>
          </section>
        ))}

        {done.length > 0 && (
          <details className="rounded-card bg-card shadow-soft">
            <summary className="cursor-pointer p-4 font-semibold">
              {`Comprados (${done.length})`}
            </summary>
            <ul className="divide-y divide-border border-t border-border">
              {done.map((item) => (
                <ShoppingRow
                  key={item.ingredientId}
                  item={item}
                  checked
                  onToggle={() => toggle(key, item.ingredientId)}
                />
              ))}
            </ul>
          </details>
        )}
      </div>
    </DataState>
  );
}
