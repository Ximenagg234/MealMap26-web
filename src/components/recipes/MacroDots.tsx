import { formatNumber, type Macros } from '@/lib/catalog';
import { GRAM_MACROS } from '@/lib/macros';

// Los tres macros en una línea: punto de color, inicial y gramos. Las calorías van aparte
export function MacroDots({ macros }: { macros: Macros }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      {GRAM_MACROS.map(({ macro, letter, name, dot }) => (
        <li key={macro} className="flex items-center gap-1">
          <span aria-hidden className={`size-2 rounded-full ${dot}`} />
          <span className="sr-only">{name}</span>
          <span aria-hidden className="text-muted">
            {letter}
          </span>
          <span className="font-semibold tabular-nums">
            {formatNumber(macros[macro])} g
          </span>
        </li>
      ))}
    </ul>
  );
}
