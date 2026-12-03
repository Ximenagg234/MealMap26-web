import { Wordmark } from './Wordmark';

// Portada al abrir la aplicación; no recibe toques, así que nunca estorba
export function Splash() {
  return (
    <div
      aria-hidden
      className="splash pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center gap-10 bg-brand text-on-brand"
    >
      <Wordmark className="text-8xl" />
      <p className="font-display text-xl italic">¿qué se te antoja hoy?</p>
    </div>
  );
}
