import { Minus, Plus } from 'lucide-react';
import { MAX_SERVINGS, MIN_SERVINGS } from '@/lib/recipe-scaling';

type ServingsStepperProps = {
  value: number;
  max?: number;
  onChange: (servings: number) => void;
};

const stepButton =
  'grid size-11 place-items-center rounded-full border border-border bg-card transition duration-200 hover:bg-soft disabled:opacity-40 disabled:hover:bg-card';

// Selector de porciones con − y +; el número se anuncia al cambiar
export function ServingsStepper({
  value,
  max = MAX_SERVINGS,
  onChange,
}: ServingsStepperProps) {
  return (
    <div
      role="group"
      aria-label="Porciones"
      className="flex items-center gap-3"
    >
      <button
        type="button"
        aria-label="Menos porciones"
        disabled={value <= MIN_SERVINGS}
        onClick={() => onChange(value - 1)}
        className={stepButton}
      >
        <Minus aria-hidden className="size-4" />
      </button>
      <span
        aria-live="polite"
        className="min-w-8 text-center text-lg font-bold tabular-nums"
      >
        {value}
      </span>
      <button
        type="button"
        aria-label="Más porciones"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={stepButton}
      >
        <Plus aria-hidden className="size-4" />
      </button>
    </div>
  );
}
