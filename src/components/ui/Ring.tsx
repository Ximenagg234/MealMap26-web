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
  children?: ReactNode;
};

// Anillo de progreso: el arco crece con el avance y el contenido queda en el centro
export function Ring({
  fraction,
  size = 40,
  strokeWidth = 4,
  colorClass,
  children,
}: RingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = fraction === null ? 0 : Math.min(1, Math.max(0, fraction));
  const color =
    colorClass ??
    (fraction === null
      ? 'text-muted'
      : fraction > OVER_GOAL
        ? 'text-danger'
        : 'text-focus');
  const circle = {
    cx: size / 2,
    cy: size / 2,
    r: radius,
    fill: 'none',
    strokeWidth,
  };

  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center ${color}`}
      style={{ width: size, height: size }}
    >
      <svg
        aria-hidden
        width={size}
        height={size}
        data-fraction={filled}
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
