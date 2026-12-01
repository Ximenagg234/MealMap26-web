'use client';

import { Target } from 'lucide-react';
import { useEffect } from 'react';
import { DataState } from '@/components/ui/DataState';
import { EMPTY_GOALS } from '@/lib/macros';
import { useMacrosStore } from '@/stores/macros-store';
import { MacroGoalsForm } from './MacroGoalsForm';

// Las metas diarias del perfil: el formulario aparece cuando ya llegaron las guardadas
export function MacroGoalsCard() {
  const { goals, status, error, load, save } = useMacrosStore();

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section
      aria-labelledby="macro-goals-title"
      className="flex flex-col gap-4 rounded-card bg-card p-6 shadow-soft"
    >
      <header className="flex flex-col gap-1">
        <h2 id="macro-goals-title" className="text-lg font-semibold">
          Metas diarias de macros
        </h2>
        <p className="text-muted">
          Con las cuatro metas guardadas puedes generar tu plan semanal.
        </p>
      </header>

      {/* El formulario toma las metas guardadas al montarse: hasta que llegan, el store sigue con el valor vacío */}
      <DataState
        status={status}
        error={error}
        isEmpty={goals === EMPTY_GOALS}
        emptyTitle="Sin metas"
        emptyIcon={Target}
        emptyDescription="Todavía no hay metas guardadas."
        onRetry={() => void load()}
      >
        <MacroGoalsForm goals={goals} onSave={save} />
      </DataState>
    </section>
  );
}
