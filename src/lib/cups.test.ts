import { describe, expect, it } from 'vitest';
import { cupsOf, formatInCups, formatLineAmount } from './cups';

describe('cupsOf', () => {
  it('los mililitros se miden a 240 por taza', () => {
    expect(cupsOf(240, 'ml', null)).toBe(1);
    expect(cupsOf(120, 'ml', 999)).toBe(0.5);
  });

  it('los gramos dependen del peso de una taza de cada ingrediente', () => {
    // Una taza de harina (120 g) no es una taza de arroz (190 g)
    expect(cupsOf(120, 'g', 120)).toBe(1);
    expect(cupsOf(190, 'g', 190)).toBe(1);
    expect(cupsOf(120, 'g', 190)).toBeCloseTo(0.63, 2);
  });

  it('sin peso por taza o en unidades no se puede medir en tazas', () => {
    expect(cupsOf(100, 'g', null)).toBeNull();
    expect(cupsOf(2, 'unidad', 100)).toBeNull();
  });
});

describe('formatInCups', () => {
  it('usa tazas con fracciones de cocina', () => {
    expect(formatInCups(240, 'ml', null)).toBe('1 taza');
    expect(formatInCups(360, 'ml', null)).toBe('1 ½ tazas');
    expect(formatInCups(180, 'ml', null)).toBe('¾ taza');
    expect(formatInCups(120, 'g', 120)).toBe('1 taza');
    expect(formatInCups(300, 'g', 120)).toBe('2 ½ tazas');
    expect(formatInCups(80, 'ml', null)).toBe('⅓ taza');
    expect(formatInCups(160, 'ml', null)).toBe('⅔ taza');
    expect(formatInCups(150, 'ml', null)).toBe('⅝ taza');
    expect(formatInCups(90, 'ml', null)).toBe('⅜ taza');
  });

  it('el mismo peso son tazas distintas según el ingrediente', () => {
    expect(formatInCups(200, 'g', 200)).toBe('1 taza'); // azúcar
    expect(formatInCups(200, 'g', 120)).toBe('1 ⅔ tazas'); // harina
    expect(formatInCups(200, 'g', 85)).toBe('2 ⅓ tazas'); // avena
  });

  it('redondea a la fracción más cercana y sube al siguiente entero', () => {
    expect(formatInCups(235, 'ml', null)).toBe('1 taza');
    expect(formatInCups(472, 'ml', null)).toBe('2 tazas');
  });

  it('con poca cantidad usa cucharadas', () => {
    expect(formatInCups(15, 'ml', null)).toBe('1 cucharada');
    expect(formatInCups(30, 'ml', null)).toBe('2 cucharadas');
    expect(formatInCups(22, 'ml', null)).toBe('1 ½ cucharadas');
    expect(formatInCups(55, 'ml', null)).toBe('3 ½ cucharadas');
  });

  it('cuatro cucharadas ya son un cuarto de taza', () => {
    expect(formatInCups(60, 'ml', null)).toBe('¼ taza');
    expect(formatInCups(58, 'ml', null)).toBe('¼ taza');
  });

  it('con muy poca cantidad usa cucharaditas y pizcas', () => {
    expect(formatInCups(5, 'ml', null)).toBe('1 cucharadita');
    expect(formatInCups(7.5, 'ml', null)).toBe('1 ½ cucharaditas');
    expect(formatInCups(2.5, 'ml', null)).toBe('½ cucharadita');
    expect(formatInCups(3, 'g', 288)).toBe('½ cucharadita'); // bicarbonato
    expect(formatInCups(1, 'g', 288)).toBe('¼ cucharadita');
    expect(formatInCups(0.4, 'g', 288)).toBe('una pizca');
    expect(formatInCups(0.75, 'g', 288)).toBe('una pizca');
    expect(formatInCups(0.8, 'g', 288)).toBe('¼ cucharadita');
  });

  it('devuelve null si no hay cómo medirlo en tazas', () => {
    expect(formatInCups(400, 'g', null)).toBeNull();
    expect(formatInCups(2, 'unidad', 100)).toBeNull();
  });
});

describe('formatLineAmount', () => {
  it('en gramos muestra la cantidad escalada con su unidad', () => {
    expect(formatLineAmount(250, 'g', 120, 'g', 250)).toBe('250 g');
    expect(formatLineAmount(2, 'unidad', null, 'g', 2)).toBe('2 unidad');
  });

  it('en tazas convierte lo que se puede y deja lo demás como está', () => {
    expect(formatLineAmount(250, 'g', 125, 'tazas', 250)).toBe('2 tazas');
    expect(formatLineAmount(400, 'g', null, 'tazas', 400)).toBe('400 g');
    expect(formatLineAmount(2, 'unidad', null, 'tazas', 2)).toBe('2 unidad');
  });
});
