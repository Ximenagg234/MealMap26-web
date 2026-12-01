'use client';

import { useEffect } from 'react';
import { Alert } from '@/components/ui/Alert';
import { DataState } from '@/components/ui/DataState';
import { Notice } from '@/components/ui/Notice';
import { groupShoppingItems } from '@/lib/shopping';
import { useShoppingListStore } from '@/stores/shopping-list-store';
import { ShoppingRow } from './ShoppingRow';

// La lista de compras de la semana: por tipo de ingrediente, con casillas para marcar lo comprado
export function ShoppingList() {
  const { items, status, error, toggleError, load, toggleBought } =
    useShoppingListStore();

  useEffect(() => {
    void load();
  }, [load]);

  // Lo marcado lo guarda la API y se borra al generar un plan nuevo
  const pending = items.filter(({ bought }) => !bought);
  const done = items.filter(({ bought }) => bought);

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
        {toggleError && <Alert message={toggleError} />}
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
                  key={`${item.ingredientId}-${item.unit}`}
                  item={item}
                  checked={false}
                  onToggle={() => void toggleBought(item)}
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
                  key={`${item.ingredientId}-${item.unit}`}
                  item={item}
                  checked
                  onToggle={() => void toggleBought(item)}
                />
              ))}
            </ul>
          </details>
        )}
      </div>
    </DataState>
  );
}
