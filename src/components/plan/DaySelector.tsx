import { Ring } from '@/components/ui/Ring';

// fraction: avance de las calorías del día frente a la meta (null si no hay meta)
export type DayChip = {
  name: string;
  short: string;
  number: number;
  fraction: number | null;
};

type DaySelectorProps = {
  days: DayChip[];
  selected: number;
  today: number;
  onSelect: (dayOfWeek: number) => void;
};

// Los siete días como píldoras con su número dentro de un anillo de calorías; la elegida se eleva y hoy lleva un punto
export function DaySelector({
  days,
  selected,
  today,
  onSelect,
}: DaySelectorProps) {
  return (
    <div
      role="group"
      aria-label="Día de la semana"
      className="grid grid-cols-7 gap-1"
    >
      {days.map(({ name, short, number, fraction }, index) => {
        const day = index + 1;
        const isSelected = day === selected;
        const isToday = day === today;

        return (
          <button
            key={name}
            type="button"
            aria-label={name}
            aria-pressed={isSelected}
            aria-current={isToday ? 'date' : undefined}
            onClick={() => onSelect(day)}
            className={`flex min-w-0 flex-col items-center gap-1 rounded-full px-0.5 py-2 transition duration-200 ${
              isSelected
                ? 'scale-105 bg-primary text-on-primary shadow-soft'
                : 'hover:bg-soft'
            }`}
          >
            <span
              className={`text-xs font-semibold ${isSelected || isToday ? '' : 'text-muted'}`}
            >
              {short}
            </span>
            {/* Sobre la píldora de acento el arco usa el color de su texto para que se lea */}
            <Ring
              fraction={fraction}
              size={36}
              strokeWidth={3}
              colorClass={isSelected ? 'text-on-primary' : undefined}
              label={`Calorías del ${name.toLowerCase()}`}
            >
              <span className="text-sm font-bold tabular-nums">{number}</span>
            </Ring>
            <span
              aria-hidden
              className={`size-1 rounded-full ${isToday ? (isSelected ? 'bg-on-primary' : 'bg-focus') : ''}`}
            />
          </button>
        );
      })}
    </div>
  );
}
