import { describe, expect, it } from 'vitest';
import { recipeLabel, splitRecipeName } from './recipe-name';

describe('nombre de una receta', () => {
  it('separa la nota de estilo del nombre', () => {
    expect(splitRecipeName('Hogao (al estilo Ego)')).toEqual({
      title: 'Hogao',
      note: 'al estilo Ego',
    });
  });

  it('junta varias notas y respeta otros paréntesis', () => {
    expect(
      splitRecipeName('Atún (al agua) (al estilo Carolina) (mis notas)'),
    ).toEqual({
      title: 'Atún (al agua)',
      note: 'al estilo Carolina · mis notas',
    });
  });

  it('muestra las firmadas por una persona como un estilo', () => {
    expect(splitRecipeName('Mazapán (Juliana Álvarez, mis notas)')).toEqual({
      title: 'Mazapán',
      note: 'al estilo Juliana Álvarez',
    });
    expect(
      splitRecipeName(
        'Bolitas de coco (panecitos, Juliana Álvarez, mis notas)',
      ),
    ).toEqual({
      title: 'Bolitas de coco (panecitos)',
      note: 'al estilo Juliana Álvarez',
    });
    expect(
      splitRecipeName('Flan (versión Juliana Álvarez, mis notas)'),
    ).toEqual({ title: 'Flan', note: 'al estilo Juliana Álvarez' });
  });

  it('hace lo mismo con las de Carolina', () => {
    expect(splitRecipeName('Arroz (Carolina Loaiza, mis notas)')).toEqual({
      title: 'Arroz',
      note: 'al estilo Carolina Loaiza',
    });
  });

  it('arma una etiqueta sin paréntesis de estilo', () => {
    expect(recipeLabel('Hogao (al estilo Yen)')).toBe('Hogao, al estilo Yen');
    expect(recipeLabel('Arepa')).toBe('Arepa');
  });
});
