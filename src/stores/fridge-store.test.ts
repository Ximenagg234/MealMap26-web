import { beforeEach, describe, expect, it } from 'vitest';
import { jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { useFridgeStore } from './fridge-store';

const rice = { ingredientId: 'i1', name: 'Arroz' };

describe('store de la nevera', () => {
  beforeEach(() => signIn('USER'));

  it('carga la nevera', async () => {
    mockFetch(jsonResponse([rice]));

    await useFridgeStore.getState().load();

    expect(useFridgeStore.getState()).toMatchObject({
      items: [rice],
      status: 'ready',
    });
  });

  it('guarda el error de la nevera', async () => {
    mockFetch(jsonResponse({ message: 'No válido' }, 400));

    await useFridgeStore.getState().load();

    expect(useFridgeStore.getState()).toMatchObject({
      status: 'error',
      error: 'No válido',
    });
  });

  it('agrega un ingrediente y vuelve a leer la nevera', async () => {
    const fetchMock = mockFetch(jsonResponse(rice, 201), jsonResponse([rice]));

    await useFridgeStore.getState().add('i1');

    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      ingredientId: 'i1',
    });
    expect(useFridgeStore.getState().items).toEqual([rice]);
  });

  it('quita un ingrediente sin volver a pedir la lista', async () => {
    useFridgeStore.setState({ items: [rice] });
    const fetchMock = mockFetch(jsonResponse(null, 204));

    await useFridgeStore.getState().remove('i1');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(useFridgeStore.getState().items).toEqual([]);
  });

  it('carga las sugerencias con los faltantes permitidos', async () => {
    const fetchMock = mockFetch(jsonResponse([]));

    await useFridgeStore.getState().loadSuggestions(2);

    expect(fetchMock.mock.calls[0][0]).toBe(
      '/backend/fridge/suggestions?maxMissing=2',
    );
    expect(useFridgeStore.getState().suggestionsStatus).toBe('ready');
  });

  it('guarda el error de las sugerencias', async () => {
    mockFetch(jsonResponse({ message: 'No válido' }, 400));

    await useFridgeStore.getState().loadSuggestions(9);

    expect(useFridgeStore.getState()).toMatchObject({
      suggestionsStatus: 'error',
      suggestionsError: 'No válido',
    });
  });
});
