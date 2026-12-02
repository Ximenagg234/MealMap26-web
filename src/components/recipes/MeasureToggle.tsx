import type { MeasureSystem } from '@/lib/cups';

const OPTIONS: { value: MeasureSystem; label: string }[] = [
  { value: 'g', label: 'Gramos' },
  { value: 'tazas', label: 'Tazas' },
];

type Props = {
  value: MeasureSystem;
  onChange: (value: MeasureSystem) => void;
};

// Elegir si los ingredientes se ven en gramos o en tazas (más fácil sin balanza)
export function MeasureToggle({ value, onChange }: Props) {
  return (
    <div
      role="group"
      aria-label="Medidas"
      className="flex rounded-full border border-border bg-card p-1"
    >
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`min-h-11 flex-1 rounded-full px-4 text-sm font-semibold transition duration-200 ${value === option.value ? 'bg-primary text-on-primary' : 'text-muted hover:bg-soft'}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
