'use client';

import { Timer, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { formatClock, stepSeconds } from '@/lib/cooking';

function StepTimer({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState<number | null>(null);
  const running = left !== null && left > 0;

  useEffect(() => {
    if (!running) return;
    const tick = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(tick);
  }, [running, left]);

  return (
    <button
      type="button"
      onClick={() => setLeft(left === null ? seconds : null)}
      className="flex min-h-11 items-center gap-2 self-start rounded-full bg-text px-5 font-bold text-bg tabular-nums"
    >
      <Timer aria-hidden className="size-5" />
      {left === null && `Temporizador ${formatClock(seconds)}`}
      {running && formatClock(left)}
      {left === 0 && '¡Tiempo!'}
    </button>
  );
}

// Mientras se cocina la pantalla no se apaga, donde el navegador lo permita
function useAwakeScreen() {
  useEffect(() => {
    const request = navigator.wakeLock?.request('screen').catch(() => null);
    return () => {
      void request?.then((lock) => lock?.release());
    };
  }, []);
}

type Props = {
  title: string;
  steps: string[];
  ingredients: ReactNode;
  onClose: () => void;
};

// Un paso grande a la vez, para no perder la línea entre ollas
export function CookMode({ title, steps, ingredients, onClose }: Props) {
  const [index, setIndex] = useState(0);
  const [listing, setListing] = useState(false);
  useAwakeScreen();

  const seconds = stepSeconds(steps[index]);
  const last = index === steps.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Cocinando ${title}`}
      className="night fixed inset-0 z-50 flex flex-col gap-4 bg-bg p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-text"
    >
      <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-3">
        <p className="font-bold break-words">{title}</p>
        <button
          type="button"
          aria-label="Salir del modo cocina"
          onClick={onClose}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-card"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>

      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-3 overflow-y-auto">
        {listing ? (
          ingredients
        ) : (
          <>
            <p className="text-sm text-muted">
              Paso {index + 1} de {steps.length}
            </p>
            <div className="flex flex-col gap-4 rounded-card bg-card p-5">
              <p aria-live="polite" className="text-2xl leading-snug font-bold">
                {steps[index]}
              </p>
              {seconds !== null && <StepTimer key={index} seconds={seconds} />}
            </div>
            {!last && (
              <p className="rounded-card bg-card p-4 text-muted opacity-70">
                {steps[index + 1]}
              </p>
            )}
          </>
        )}
      </div>

      <div className="mx-auto flex w-full max-w-xl gap-2">
        <button
          type="button"
          aria-pressed={listing}
          onClick={() => setListing(!listing)}
          className="min-h-13 rounded-full bg-card px-4 font-semibold"
        >
          Ingredientes
        </button>
        <button
          type="button"
          disabled={index === 0}
          onClick={() => {
            setListing(false);
            setIndex(index - 1);
          }}
          className="min-h-13 rounded-full bg-card px-4 font-semibold disabled:opacity-40"
        >
          Atrás
        </button>
        <button
          type="button"
          onClick={() => {
            setListing(false);
            if (last) onClose();
            else setIndex(index + 1);
          }}
          className="min-h-13 flex-1 rounded-full bg-accent px-4 font-bold text-on-accent"
        >
          {last ? 'Terminar' : 'Siguiente'}
        </button>
      </div>
    </div>
  );
}
