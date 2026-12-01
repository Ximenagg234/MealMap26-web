import { beforeEach, describe, expect, it } from 'vitest';
import { EMPTY_GOALS } from '@/lib/macros';
import { jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { macroGoals } from '@/test/fixtures';
import { useMacrosStore } from './macros-store';

describe('store de metas de macros', () => {
  beforeEach(() => signIn('USER'));

  it('empieza sin metas y sin cargar', () => {
    expect(useMacrosStore.getState()).toMatchObject({
      goals: EMPTY_GOALS,
      status: 'idle',
      error: null,
    });
  });

  it('carga las metas del usuario', async () => {
    const fetchMock = mockFetch(jsonResponse(macroGoals));

    await useMacrosStore.getState().load();

    expect(fetchMock.mock.calls[0][0]).toBe('/backend/users/me/macros');
    expect(useMacrosStore.getState()).toMatchObject({
      goals: macroGoals,
      status: 'ready',
    });
  });

  it('conserva los null de las metas que aún no se configuran', async () => {
    mockFetch(jsonResponse(EMPTY_GOALS));

    await useMacrosStore.getState().load();

    expect(useMacrosStore.getState().goals).toEqual(EMPTY_GOALS);
    expect(useMacrosStore.getState().status).toBe('ready');
  });

  it('olvida las metas anteriores mientras vuelve a cargar', async () => {
    useMacrosStore.setState({ goals: macroGoals, status: 'ready' });
    mockFetch(jsonResponse({ message: 'No válido' }, 400));

    await useMacrosStore.getState().load();

    expect(useMacrosStore.getState()).toMatchObject({
      goals: EMPTY_GOALS,
      status: 'error',
      error: 'No válido',
    });
  });

  it('guarda las metas y deja las que devuelve la API', async () => {
    const fetchMock = mockFetch(jsonResponse(macroGoals));

    await useMacrosStore.getState().save(macroGoals);

    expect(fetchMock.mock.calls[0]).toEqual([
      '/backend/users/me/macros',
      expect.objectContaining({ method: 'PATCH' }),
    ]);
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual(
      macroGoals,
    );
    expect(useMacrosStore.getState()).toMatchObject({
      goals: macroGoals,
      status: 'ready',
    });
  });

  it('lanza el error de la API al guardar y no cambia las metas', async () => {
    useMacrosStore.setState({ goals: macroGoals, status: 'ready' });
    mockFetch(jsonResponse({ message: 'Valor fuera de rango' }, 400));

    await expect(
      useMacrosStore.getState().save({ ...macroGoals, dailyCalories: 100 }),
    ).rejects.toThrow('Valor fuera de rango');

    expect(useMacrosStore.getState().goals).toEqual(macroGoals);
  });
});
