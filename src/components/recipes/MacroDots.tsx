import { formatNumber, type Macros } from '@/lib/catalog';

const ITEMS = [
  { key: 'protein', letter: 'P', name: 'Proteína', dot: 'bg-macro-protein' },
  { key: 'carbs', letter: 'C', name: 'Carbohidratos', dot: 'bg-macro-carbs' },
  { key: 'fat', letter: 'G', name: 'Grasas', dot: 'bg-macro-fat' },
] as const;

// Los tres macros en una línea: punto de color, inicial y gramos. Las calorías van aparte
export function MacroDots({ macros }: { macros: Macros }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      {ITEMS.map(({ key, letter, name, dot }) => (
        <li key={key} className="flex items-center gap-1">
          <span aria-hidden className={`size-2 rounded-full ${dot}`} />
          <span className="sr-only">{name}</span>
          <span aria-hidden className="text-muted">
            {letter}
          </span>
          <span className="font-semibold tabular-nums">
            {formatNumber(macros[key])} g
          </span>
        </li>
      ))}
    </ul>
  );
}
