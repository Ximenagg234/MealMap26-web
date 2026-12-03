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

  it('arma una etiqueta sin paréntesis de estilo', () => {
    expect(recipeLabel('Hogao (al estilo Yen)')).toBe('Hogao, al estilo Yen');
    expect(recipeLabel('Arepa')).toBe('Arepa');
  });
});
