import { describe, expect, it } from 'vitest';
import { useBoughtStore } from './bought-store';

const KEY = 'user-1:2026-11-30';

describe('store de lo comprado', () => {
  it('empieza sin nada marcado', () => {
    expect(useBoughtStore.getState().bought).toEqual({});
  });

  it('marca un ingrediente como comprado', () => {
    useBoughtStore.getState().toggle(KEY, 'ing-1');

    expect(useBoughtStore.getState().bought[KEY]).toEqual(['ing-1']);
  });

  it('lo desmarca al tocarlo otra vez', () => {
    useBoughtStore.getState().toggle(KEY, 'ing-1');
    useBoughtStore.getState().toggle(KEY, 'ing-1');

    expect(useBoughtStore.getState().bought[KEY]).toEqual([]);
  });

  it('conserva lo ya marcado al marcar otro', () => {
    useBoughtStore.getState().toggle(KEY, 'ing-1');
    useBoughtStore.getState().toggle(KEY, 'ing-2');

    expect(useBoughtStore.getState().bought[KEY]).toEqual(['ing-1', 'ing-2']);
  });

  it('separa lo marcado por cuenta y por semana', () => {
    useBoughtStore.getState().toggle(KEY, 'ing-1');
    useBoughtStore.getState().toggle('user-2:2026-11-30', 'ing-2');
    useBoughtStore.getState().toggle('user-1:2026-12-07', 'ing-3');

    expect(useBoughtStore.getState().bought).toEqual({
      [KEY]: ['ing-1'],
      'user-2:2026-11-30': ['ing-2'],
      'user-1:2026-12-07': ['ing-3'],
    });
  });

  it('lo guarda en el navegador', () => {
    useBoughtStore.getState().toggle(KEY, 'ing-1');

    expect(localStorage.getItem('mealmap-bought')).toContain('ing-1');
  });
});
