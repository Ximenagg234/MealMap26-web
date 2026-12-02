import { formatNumber, type Unit } from './catalog';

// Una taza son 240 ml, una cucharada es 1/16 de taza y una cucharadita, 1/3 de cucharada
export const ML_PER_CUP = 240;
const TABLESPOONS_PER_CUP = 16;
const TEASPOONS_PER_TABLESPOON = 3;

// Fracciones que se usan en una cocina: octavos y tercios
const FRACTIONS: { value: number; symbol: string }[] = [
  { value: 0, symbol: '' },
  { value: 1 / 8, symbol: '⅛' },
  { value: 1 / 4, symbol: '¼' },
  { value: 1 / 3, symbol: '⅓' },
  { value: 3 / 8, symbol: '⅜' },
  { value: 1 / 2, symbol: '½' },
  { value: 5 / 8, symbol: '⅝' },
  { value: 2 / 3, symbol: '⅔' },
  { value: 3 / 4, symbol: '¾' },
  { value: 7 / 8, symbol: '⅞' },
  { value: 1, symbol: '' },
];

// Número con su fracción más cercana ("1 ½", "¾"); lo que redondea al entero siguiente lo sube
function withFraction(amount: number, steps = FRACTIONS) {
  let whole = Math.floor(amount);
  const rest = amount - whole;
  const nearest = steps.reduce((best, fraction) =>
    Math.abs(fraction.value - rest) < Math.abs(best.value - rest)
      ? fraction
      : best,
  );
  if (nearest.value === 1) whole += 1;
  const text = [whole > 0 ? String(whole) : '', nearest.symbol]
    .filter(Boolean)
    .join(' ');
  return { text, total: whole + (nearest.value === 1 ? 0 : nearest.value) };
}

const plural = (amount: number, one: string, many: string) =>
  amount <= 1 ? one : many;

// Cuánto es la cantidad en tazas, o null si no se puede medir en tazas
export function cupsOf(
  quantity: number,
  unit: Unit,
  gramsPerCup: number | null,
): number | null {
  if (unit === 'unidad') return null;
  if (unit === 'ml') return quantity / ML_PER_CUP;
  return gramsPerCup ? quantity / gramsPerCup : null;
}

// La cantidad en la medida que usa una cocina de casa: tazas, cucharadas o cucharaditas.
// Una taza de arroz no pesa lo mismo que una de harina, por eso depende del ingrediente.
// Devuelve null cuando no hay forma de medirla en tazas (se deja en gramos o unidades).
export function formatInCups(
  quantity: number,
  unit: Unit,
  gramsPerCup: number | null,
): string | null {
  const cups = cupsOf(quantity, unit, gramsPerCup);
  if (cups === null) return null;

  // A partir de un cuarto de taza se mide en tazas
  if (cups >= 0.25) {
    const { text, total } = withFraction(cups);
    return `${text} ${plural(total, 'taza', 'tazas')}`;
  }

  const tablespoons = cups * TABLESPOONS_PER_CUP;
  if (tablespoons >= 1) {
    const half = Math.round(tablespoons * 2) / 2;
    // 4 cucharadas ya son un cuarto de taza
    if (half >= 4) return '¼ taza';
    const { text, total } = withFraction(
      half,
      FRACTIONS.filter((f) => [0, 0.5, 1].includes(f.value)),
    );
    return `${text} ${plural(total, 'cucharada', 'cucharadas')}`;
  }

  const teaspoons = tablespoons * TEASPOONS_PER_TABLESPOON;
  // Menos de un cuarto de cucharadita es una pizca
  if (teaspoons <= 0.125) return 'una pizca';
  const quarters = withFraction(
    teaspoons,
    FRACTIONS.filter((f) => [0, 0.25, 0.5, 0.75, 1].includes(f.value)),
  );
  return `${quarters.text} ${plural(quarters.total, 'cucharadita', 'cucharaditas')}`;
}

export type MeasureSystem = 'g' | 'tazas';

// Texto de una línea de receta en el sistema elegido; en tazas, lo que no se puede medir así
// (carnes, huevos, panes) sigue en gramos o unidades.
export function formatLineAmount(
  quantity: number,
  unit: Unit,
  gramsPerCup: number | null,
  system: MeasureSystem,
  metric: number,
): string {
  if (system === 'tazas') {
    const cups = formatInCups(quantity, unit, gramsPerCup);
    if (cups) return cups;
  }
  return `${formatNumber(metric)} ${unit}`;
}
