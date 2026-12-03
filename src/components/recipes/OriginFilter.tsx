import { OriginDoodle } from './OriginDoodle';

// Cada dibujo va un poco torcido, como las letras del nombre
const TILT = ['-rotate-8', 'rotate-6', '-rotate-4', 'rotate-8'];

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
        {options.map(([origin, label, count], index) => (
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
            <OriginDoodle
              origin={origin}
              className={`size-10 ${TILT[index % TILT.length]}`}
            />
            <span className="font-logo text-base whitespace-nowrap">
              {label}
            </span>
            <span className="text-xs text-muted tabular-nums">{count}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
