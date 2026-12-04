import { describe, expect, it } from 'vitest';
import { formatClock, stepSeconds, toSteps } from './cooking';

describe('cocinar', () => {
  it('separa los pasos y quita su numeración', () => {
    expect(toSteps('1. Picar\n\n2) Sofreír')).toEqual(['Picar', 'Sofreír']);
    expect(toSteps(null)).toEqual([]);
  });

  it('reconoce el tiempo de un paso', () => {
    expect(stepSeconds('Hornear 20 minutos')).toBe(1200);
    expect(stepSeconds('Dejar 2 horas')).toBe(7200);
    expect(stepSeconds('Esperar 0 min')).toBeNull();
    expect(stepSeconds('Servir')).toBeNull();
    expect(formatClock(65)).toBe('1:05');
  });
});
