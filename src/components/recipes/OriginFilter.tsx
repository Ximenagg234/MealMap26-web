import { HOUSE_ORIGIN } from '@/lib/recipe-origin';

const EMOJIS: Record<string, string> = {
  Ego: '👩‍🍳',
  Yen: '📱',
  'Mis notas': '📝',
  [HOUSE_ORIGIN]: '🏠',
};

type Props = {
  origins: [string, number][];
  value: string | null;
  onChange: (origin: string | null) => void;
};

// Tarjetas para mirar las recetas según de quién vienen
export function OriginFilter({ origins, value, onChange }: Props) {
  const total = origins.reduce((sum, [, count]) => sum + count, 0);
  const options: [string | null, string, number][] = [
    [null, 'Todas', total],
    ...origins.map(([origin, count]): [string, string, number] => [
      origin,
      origin,
      count,
    ]),
  ];

  return (
    <section aria-labelledby="origen" className="flex flex-col gap-2">
      <h2 id="origen" className="font-semibold">
        ¿De dónde vienen?
      </h2>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {options.map(([origin, label, count]) => (
          <button
            key={label}
            type="button"
            aria-pressed={value === origin}
            onClick={() => onChange(origin)}
            className={`flex min-w-24 shrink-0 flex-col items-center gap-1 rounded-card border-2 px-3 py-2 transition duration-200 ${
              value === origin
                ? 'border-focus bg-soft'
                : 'border-transparent bg-card shadow-soft hover:bg-soft'
            }`}
          >
            <span aria-hidden className="text-2xl leading-none">
              {origin === null ? '🍽️' : (EMOJIS[origin] ?? '✨')}
            </span>
            <span className="text-sm font-semibold whitespace-nowrap">
              {label}
            </span>
            <span className="text-xs text-muted tabular-nums">{count}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
