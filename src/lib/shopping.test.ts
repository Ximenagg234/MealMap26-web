import { describe, expect, it } from 'vitest';
import { shoppingItems } from '@/test/fixtures';
import { groupShoppingItems, splitLabel } from './shopping';

describe('utilidades de la lista de compras', () => {
  it.each([
    ['1,06 kg de pechuga de pollo', '1,06 kg', 'pechuga de pollo'],
    ['500 g de arroz blanco', '500 g', 'arroz blanco'],
    ['2 unidades de arepa de maíz', '2 unidades', 'arepa de maíz'],
  ])('separa "%s" en cantidad y texto', (label, quantity, text) => {
    expect(splitLabel(label)).toEqual({ quantity, text });
  });

  it('si el texto no tiene cantidad lo deja entero', () => {
    expect(splitLabel('Sal')).toEqual({ quantity: null, text: 'Sal' });
  });

  it('agrupa por tipo de ingrediente en el orden de la nevera', () => {
    const groups = groupShoppingItems(shoppingItems);

    expect(groups.map(({ title }) => title)).toEqual(['Proteínas', 'Despensa']);
    expect(groups[0].items.map(({ name }) => name)).toEqual([
      'Pechuga de pollo',
    ]);
    expect(groups[1].items.map(({ name }) => name)).toEqual(['Arroz']);
  });

  it('usa el tipo de la API y no el nombre del ingrediente', () => {
    const [rice] = shoppingItems;

    const groups = groupShoppingItems([{ ...rice, type: 'DAIRY' }]);

    expect(groups.map(({ title }) => title)).toEqual(['Lácteos y huevos']);
  });

  it('omite los grupos sin ingredientes', () => {
    expect(groupShoppingItems([])).toEqual([]);
  });
});
