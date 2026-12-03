import { describe, expect, it } from 'vitest';
import { countOrigins, originOf } from './recipe-origin';

describe('origen de una receta', () => {
  it.each([
    ['Hogao (al estilo Ego)', 'Ego'],
    ['Torta (al estilo Carolina Loaiza) (mis notas)', 'Carolina Loaiza'],
    ['Bizcochuelo (mis notas)', 'Mis notas'],
    ['Arepa con queso', 'De la casa'],
  ])('%s viene de %s', (name, origin) => {
    expect(originOf(name)).toBe(origin);
  });

  it('ordena por cantidad y deja las de la casa al final', () => {
    expect(
      countOrigins([
        'A',
        'B',
        'C',
        'D (al estilo Yen)',
        'E (al estilo Ego)',
        'F (al estilo Ego)',
      ]),
    ).toEqual([
      ['Ego', 2],
      ['Yen', 1],
      ['De la casa', 3],
    ]);
  });
});
