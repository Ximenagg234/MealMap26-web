'use client';

import { useRouter } from 'next/navigation';
import { PreferencesForm } from '@/components/preferences/PreferencesForm';
import { PageHeader } from '@/components/ui/PageHeader';
import { EMPTY_PREFERENCES } from '@/lib/preferences';
import { usePreferencesStore } from '@/stores/preferences-store';

// Bienvenida: se pregunta una sola vez; después se cambia desde el perfil
export default function PreferencesPage() {
  const router = useRouter();
  const save = usePreferencesStore((state) => state.save);

  return (
    <>
      <PageHeader
        title="Cuéntanos qué evitas"
        description="Así tus recetas, sugerencias y plan semanal salen ya sin lo que no puedes o no quieres comer. Puedes cambiarlo cuando quieras desde tu perfil."
      />
      <section className="rounded-card bg-card p-6 shadow-soft">
        <PreferencesForm
          initial={EMPTY_PREFERENCES}
          submitLabel="Guardar y continuar"
          skipLabel="No tengo ninguna restricción"
          onSubmit={async (input) => {
            await save(input);
            router.replace('/inicio');
          }}
        />
      </section>
    </>
  );
}
