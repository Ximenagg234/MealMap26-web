'use client';

import { CircleCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';

// Lo que tarda el aviso en irse solo
const VISIBLE_MS = 4000;

// Confirmación de una acción que salió bien: flota sobre la pantalla, se anuncia sin interrumpir y se va sola.
// Cada aviso nuevo es un montaje nuevo, así que el temporizador arranca de cero.
export function Notice({
  message,
  raised = false,
}: {
  message: string;
  // Más arriba de lo normal, para dejar libre lo que ya flota abajo (la píldora de la compra)
  raised?: boolean;
}) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    // Sobre la barra de pestañas en el celular y abajo a la derecha en pantallas grandes
    <div
      className={`pointer-events-none fixed inset-x-4 z-40 flex justify-center lg:inset-x-auto lg:right-6 ${raised ? 'bottom-44 lg:bottom-24' : 'bottom-24 lg:bottom-6'}`}
    >
      <div
        role="status"
        className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-button bg-hero py-3 pr-2 pl-4 text-sm font-medium text-on-hero shadow-soft"
      >
        <CircleCheck aria-hidden className="size-5 shrink-0 text-primary" />
        <p className="flex-1">{message}</p>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Cerrar aviso"
          className="grid size-8 shrink-0 place-items-center rounded-full text-hero-muted hover:text-on-hero"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  );
}
