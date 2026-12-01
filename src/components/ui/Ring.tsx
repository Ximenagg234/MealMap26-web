import type { ReactNode } from 'react';

// Por encima de este avance se avisa de que el día se pasó de la meta
const OVER_GOAL = 1.1;

type RingProps = {
  // Avance de 0 a 1 (puede pasarse de 1); null = sin meta, y la pista se dibuja punteada
  fraction: number | null;
  size?: number;
  strokeWidth?: number;
  // Color del arco; sin él se usa el de acento, o el de aviso si se pasó de la meta
  colorClass?: string;
  // Nombre accesible; sin él el anillo es solo decoración y el contenido ya dice lo mismo
  label?: string;
  children?: ReactNode;
};

// Anillo de progreso: el arco crece con el avance y el contenido queda en el centro
export function Ring({
  fraction,
  size = 40,
  strokeWidth = 4,
  colorClass,
  label,
  children,
}: RingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = fraction === null ? 0 : Math.min(1, Math.max(0, fraction));
  const overPercent =
    fraction !== null && fraction > OVER_GOAL
      ? Math.round(fraction * 100)
      : null;
  const color =
    colorClass ??
    (fraction === null
      ? 'text-muted'
      : overPercent !== null
        ? 'text-danger'
        : 'text-focus');
  const progress = {
    role: 'progressbar',
    'aria-label': label,
    'aria-valuemin': 0,
    'aria-valuemax': 100,
    // Sin meta no hay avance que reportar: la barra queda indeterminada
    'aria-valuenow': fraction === null ? undefined : Math.round(filled * 100),
    // El arco se detiene en 100 %, así que el exceso se dice con palabras
    'aria-valuetext':
      overPercent === null
        ? undefined
        : `${overPercent} %, por encima de la meta`,
  };
  const circle = {
    cx: size / 2,
    cy: size / 2,
    r: radius,
    fill: 'none',
    strokeWidth,
  };

  return (
    <span
      {...(label ? progress : {})}
      className={`relative inline-grid shrink-0 place-items-center ${color}`}
      style={{ width: size, height: size }}
    >
      <svg
        aria-hidden
        width={size}
        height={size}
        className="absolute inset-0 -rotate-90"
      >
        <circle
          {...circle}
          className="stroke-border"
          strokeDasharray={fraction === null ? '3 4' : undefined}
        />
        {filled > 0 && (
          <circle
            {...circle}
            className="stroke-current"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - filled)}
          />
        )}
      </svg>
      {children}
    </span>
  );
}
