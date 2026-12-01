import { describe, expect, it } from 'vitest';
import { scaleQuantity } from './recipe-scaling';

describe('scaleQuantity', () => {
  it('deja igual la cantidad con las porciones de la receta', () => {
    expect(scaleQuantity(400, 'g', 2, 2)).toBe(400);
  });

  it('escala proporcionalmente', () => {
    expect(scaleQuantity(400, 'g', 2, 6)).toBe(1200);
    expect(scaleQuantity(250, 'ml', 4, 1)).toBe(63);
  });

  it('redondea gramos y mililitros a enteros', () => {
    expect(scaleQuantity(100, 'g', 3, 1)).toBe(33);
    expect(scaleQuantity(100, 'ml', 3, 2)).toBe(67);
  });

  it('redondea las unidades a un decimal', () => {
    expect(scaleQuantity(1, 'unidad', 3, 1)).toBe(0.3);
    expect(scaleQuantity(2, 'unidad', 2, 3)).toBe(3);
  });

  it('no redondea a cero lo que la receta sí lleva', () => {
    expect(scaleQuantity(1, 'g', 4, 1)).toBe(1);
  });
});
