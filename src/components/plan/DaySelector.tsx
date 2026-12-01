import { DAY_NAMES } from '@/lib/meal-plan';

type DaySelectorProps = {
  selected: number;
  today: number;
  onSelect: (dayOfWeek: number) => void;
};

// Siete círculos de lunes a domingo: el elegido va relleno y el de hoy lleva un anillo
export function DaySelector({ selected, today, onSelect }: DaySelectorProps) {
  return (
    <div
      role="group"
      aria-label="Día de la semana"
      className="flex gap-2 overflow-x-auto py-1"
    >
      {DAY_NAMES.map((name, index) => {
        const day = index + 1;
        return (
          <button
            key={name}
            type="button"
            aria-label={name}
            aria-pressed={day === selected}
            aria-current={day === today ? 'date' : undefined}
            onClick={() => onSelect(day)}
            className="grid size-12 shrink-0 place-items-center rounded-full border border-border bg-card font-bold transition duration-200 hover:bg-soft aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-on-primary aria-current:ring-2 aria-current:ring-focus aria-current:ring-offset-2"
          >
            {name[0]}
          </button>
        );
      })}
    </div>
  );
}
