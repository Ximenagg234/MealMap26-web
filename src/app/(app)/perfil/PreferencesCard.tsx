'use client';

import { ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PreferencesForm } from '@/components/preferences/PreferencesForm';
import { DataState } from '@/components/ui/DataState';
import { Notice } from '@/components/ui/Notice';
import { usePreferencesStore } from '@/stores/preferences-store';

// Restricciones alimentarias del perfil: el formulario aparece cuando ya llegaron las guardadas
export function PreferencesCard() {
  const { preferences, status, error, load, save } = usePreferencesStore();
  // Cada guardado es un aviso nuevo
  const [saved, setSaved] = useState(0);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section
      aria-labelledby="preferences-title"
      className="flex flex-col gap-4 rounded-card bg-card p-6 shadow-soft"
    >
      <header className="flex flex-col gap-1">
        <h2 id="preferences-title" className="text-lg font-semibold">
          Mis restricciones alimentarias
        </h2>
        <p className="text-muted">
          Se aplican solas a tus sugerencias de la nevera y a tu plan semanal.
        </p>
      </header>

      <DataState
        status={status}
        error={error}
        // Mientras llegan, el formulario no se muestra: toma lo guardado al montarse
        isEmpty={status === 'loading'}
        emptyTitle="Sin restricciones"
        emptyIcon={ShieldAlert}
        emptyDescription="Todavía no hay restricciones guardadas."
        onRetry={() => void load()}
      >
        <PreferencesForm
          initial={preferences}
          submitLabel="Guardar restricciones"
          onSubmit={async (input) => {
            await save(input);
            setSaved((count) => count + 1);
          }}
        />
      </DataState>
      {saved > 0 && (
        <Notice key={saved} message="Guardamos tus restricciones." />
      )}
    </section>
  );
}
