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

// Los siete días con su abreviatura, su número y un anillo con el avance de calorías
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
            className="flex min-w-0 flex-col items-center gap-1 rounded-button py-1 transition duration-200 hover:bg-soft"
          >
            <span
              className={`text-xs font-semibold ${isToday ? 'text-text' : 'text-muted'}`}
            >
              {short}
            </span>
            <Ring
              fraction={fraction}
              size={40}
              strokeWidth={3}
              label={`Calorías del ${name.toLowerCase()}`}
            >
              <span
                className={`grid size-8 place-items-center rounded-full text-sm font-bold ${isSelected ? 'bg-primary text-on-primary' : ''}`}
              >
                {number}
              </span>
            </Ring>
            <span
              aria-hidden
              className={`size-1 rounded-full ${isToday ? 'bg-focus' : ''}`}
            />
          </button>
        );
      })}
    </div>
  );
}
