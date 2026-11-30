// Ilustración propia de un plato, mientras no haya fotografías con licencia
export function PlateArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      role="img"
      aria-label="Plato con arroz, verduras y aguacate"
      className={className}
    >
      <circle cx="120" cy="120" r="116" fill="var(--surface-0)" />
      <circle cx="120" cy="120" r="94" fill="var(--surface-200)" />
      <path d="M120 120V34a86 86 0 0 1 74 129z" fill="var(--brand-lime-500)" />
      <path
        d="M120 120l74 43a86 86 0 0 1-148 0z"
        fill="var(--accent-amber-500)"
      />
      <path d="M120 120l-74 43a86 86 0 0 1 74-129z" fill="var(--surface-50)" />
      <g fill="var(--brand-lime-700)">
        <circle cx="150" cy="82" r="13" />
        <circle cx="170" cy="110" r="10" />
        <circle cx="146" cy="112" r="8" />
      </g>
      <g fill="var(--accent-berry-700)">
        <circle cx="103" cy="172" r="9" />
        <circle cx="132" cy="180" r="11" />
        <circle cx="155" cy="166" r="7" />
      </g>
      <ellipse
        cx="80"
        cy="95"
        rx="24"
        ry="32"
        fill="var(--brand-lime-300)"
        transform="rotate(35 80 95)"
      />
      <circle cx="80" cy="97" r="11" fill="var(--brand-lime-700)" />
    </svg>
  );
}
