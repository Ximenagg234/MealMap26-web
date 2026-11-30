const base =
  'inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-button px-6 text-base font-bold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60';

const variants = {
  primary: 'bg-primary text-on-primary hover:brightness-95',
  secondary: 'border border-border bg-card text-text hover:bg-soft',
};

export type ButtonVariant = keyof typeof variants;

// Compartido entre botones y enlaces con aspecto de botón
export function buttonStyles(variant: ButtonVariant = 'primary'): string {
  return `${base} ${variants[variant]}`;
}
