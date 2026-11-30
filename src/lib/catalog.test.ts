import { describe, expect, it } from 'vitest';
import { buildQuery, formatNumber } from './catalog';

describe('buildQuery', () => {
  it('omite los valores vacíos', () => {
    expect(
      buildQuery({ search: 'pollo', categoryId: '', maxPrepTime: 20 }),
    ).toBe('?search=pollo&maxPrepTime=20');
  });

  it('devuelve texto vacío si no hay filtros', () => {
    expect(buildQuery({ search: '', maxCalories: undefined })).toBe('');
  });

  it('conserva el cero', () => {
    expect(buildQuery({ maxMissing: 0 })).toBe('?maxMissing=0');
  });
});

describe('formatNumber', () => {
  it('redondea a un decimal', () => {
    expect(formatNumber(685.68)).toBe('685,7');
  });
});
