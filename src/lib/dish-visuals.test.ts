import { describe, expect, it } from 'vitest';
import { dishEmoji } from './dish-visuals';

describe('dishEmoji', () => {
  it('reconoce el plato por su nombre, con o sin tildes', () => {
    expect(dishEmoji('Sancocho express')).toBe('🍲');
    expect(dishEmoji('Salmón al horno')).toBe('🐟');
  });

  it('usa un plato genérico si no reconoce el nombre', () => {
    expect(dishEmoji('Receta 1')).toBe('🍽️');
  });
});
