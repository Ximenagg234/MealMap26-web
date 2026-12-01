import type { Unit } from './catalog';

export const MIN_SERVINGS = 1;
export const MAX_SERVINGS = 12;

// Cantidad de un ingrediente para otro número de porciones: gramos y mililitros enteros, unidades con un decimal
export function scaleQuantity(
  quantity: number,
  unit: Unit,
  baseServings: number,
  servings: number,
): number {
  const scaled = (quantity * servings) / baseServings;
  if (unit === 'unidad') return Math.round(scaled * 10) / 10;
  // Nunca se redondea a 0 algo que sí lleva la receta
  return Math.max(1, Math.round(scaled));
}
