const ROWS = ['AN', 'TO', 'JO'];
// Cada letra se inclina y sube o baja un poco, como puesta a mano
const TILT = [-9, 7, -4, 10, -7, 5];
const DROP = [0.06, -0.08, 0.04, -0.04, 0.08, -0.06];

type Props = { className?: string };

// El nombre en letras gorditas apiladas; para lectores de pantalla es una sola palabra
export function Wordmark({ className = '' }: Props) {
  return (
    <span
      className={`inline-block text-center font-logo leading-[0.78] tracking-wide font-extrabold ${className}`}
    >
      <span className="sr-only">Antojo</span>
      {ROWS.map((row, line) => (
        <span key={row} aria-hidden className="block">
          {[...row].map((letter, column) => {
            const index = line * 2 + column;
            return (
              <span
                key={index}
                className="inline-block"
                style={{
                  transform: `translateY(${DROP[index]}em) rotate(${TILT[index]}deg)`,
                }}
              >
                <span
                  className="letter inline-block"
                  style={{ animationDelay: `${index * 110}ms` }}
                >
                  {letter}
                </span>
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}
