import type { ReactNode } from 'react';
import { HOUSE_ORIGIN } from '@/lib/recipe-origin';

// Cada dibujo tiene la silueta, que se mancha de color, y los detalles que solo van en trazo
type Drawing = [shape: ReactNode, details: ReactNode];

const PLATE: Drawing = [
  <circle key="s" cx="32" cy="34" r="17" />,
  <>
    <circle cx="32" cy="34" r="11" />
    <path d="M7 14v10q0 4 4 4t4-4V14M11 14v38" />
    <path d="M55 52V13q-7 5-6 20h6" />
  </>,
];

const SPARKLE: Drawing = [
  <path key="s" d="M30 8q4 19 22 24-18 4-22 24-4-19-21-24 18-5 21-24z" />,
  <path key="d" d="M51 7v12M45 13h12M52 48v8M48 52h8" />,
];

const DRAWINGS: Record<string, Drawing> = {
  Ego: [
    <path
      key="s"
      d="M20 34q-11-1-10-11 2-9 12-7 3-9 11-8 9 0 10 9 11-2 12 7 0 10-11 10l-1 19q-11 4-21 0z"
    />,
    <path key="d" d="M22 45q11 3 21 0" />,
  ],
  'Mis notas': [
    <path key="s" d="M13 10q16-3 30 0l1 45q-16 3-31 0z" />,
    <>
      <path d="M19 20h17M19 28h12" />
      <path d="M36 48l2-9 17-19q5-1 6 5L44 45z" />
    </>,
  ],
  Yen: [
    <rect key="s" x="18" y="7" width="29" height="50" rx="8" />,
    <>
      <path d="M28 13h9M29 51h7" />
      <path d="M32 40q-12-8-6-13 4-2 6 2 3-5 7-2 5 5-7 13z" />
    </>,
  ],
  [HOUSE_ORIGIN]: [
    <path key="s" d="M13 29l19-17 20 17-1 27q-19 3-37 0z" />,
    <>
      <path d="M6 32L32 9l27 23M43 18v-8h6v13" />
      <path d="M26 57V46q6-7 12 0v11" />
    </>,
  ],
};

type Props = { origin: string | null; className?: string };

// Dibujos de trazo grueso con la mancha corrida, a juego con las letras de la marca
export function OriginDoodle({ origin, className = '' }: Props) {
  const [shape, details] =
    origin === null ? PLATE : (DRAWINGS[origin] ?? SPARKLE);
  return (
    <svg
      aria-hidden
      viewBox="-2 -2 70 70"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`text-focus ${className}`}
    >
      <g transform="translate(5 4)" className="fill-doodle" stroke="none">
        {shape}
      </g>
      {shape}
      {details}
    </svg>
  );
}
