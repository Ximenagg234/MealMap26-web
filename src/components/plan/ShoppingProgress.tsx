type ShoppingProgressProps = {
  done: number;
  total: number;
};

// Píldora fija sobre la barra de pestañas (abajo al centro en pantallas grandes) con el avance de la compra
export function ShoppingProgress({ done, total }: ShoppingProgressProps) {
  const text = `${done} de ${total} comprados`;
  // DataState no deja pasar una lista vacía, así que total nunca es 0
  const fraction = done / total;

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-20 z-30 flex justify-center lg:bottom-6">
      <div className="animate-pill-rise pointer-events-auto flex w-full max-w-xs flex-col gap-2 rounded-full bg-hero px-5 py-3 text-on-hero shadow-soft">
        <span className="text-center text-sm font-semibold tabular-nums">
          {text}
        </span>
        <div
          role="progressbar"
          aria-label="Avance de la compra"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          aria-valuetext={text}
          className="h-1 overflow-hidden rounded-full bg-hero-muted/40"
        >
          {/* Crece con scaleX desde la izquierda: animar el ancho obligaría al navegador a recalcular el diseño */}
          <div
            className="h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${fraction})` }}
          />
        </div>
      </div>
    </div>
  );
}
