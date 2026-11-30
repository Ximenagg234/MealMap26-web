import { beforeEach, describe, expect, it, vi } from 'vitest';
import { jsonResponse, signIn } from '@/test/helpers';
import { useCategoriesStore } from './catalog-stores';
import { errorMessage } from './create-resource-store';

const lunch = { id: 'c1', name: 'Almuerzo' };

function stubFetch(...responses: (Response | Promise<Response>)[]) {
  const fetchMock = vi.fn<typeof fetch>();
  for (const response of responses)
    fetchMock.mockReturnValueOnce(Promise.resolve(response));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('store de un recurso', () => {
  beforeEach(() => signIn('ADMIN'));

  it('carga la lista y guarda el filtro', async () => {
    const fetchMock = stubFetch(jsonResponse([lunch]));

    await useCategoriesStore.getState().load('?search=alm');

    const state = useCategoriesStore.getState();
    expect(state.items).toEqual([lunch]);
    expect(state.status).toBe('ready');
    expect(state.query).toBe('?search=alm');
    expect(fetchMock.mock.calls[0][0]).toBe('/backend/categories?search=alm');
  });

  it('guarda el error si la carga falla', async () => {
    stubFetch(jsonResponse({ message: 'Sin permiso' }, 403));

    await useCategoriesStore.getState().load();

    expect(useCategoriesStore.getState()).toMatchObject({
      status: 'error',
      error: 'Sin permiso',
    });
  });

  it('descarta una respuesta vieja si se pidió otro filtro', async () => {
    let finishFirst: (response: Response) => void = () => undefined;
    const slow = new Promise<Response>((resolve) => (finishFirst = resolve));
    stubFetch(slow, jsonResponse([{ id: 'n', name: 'Nueva' }]));

    const first = useCategoriesStore.getState().load('?a=1');
    await useCategoriesStore.getState().load('?b=2');
    finishFirst(jsonResponse([lunch]));
    await first;

    expect(useCategoriesStore.getState().items).toEqual([
      { id: 'n', name: 'Nueva' },
    ]);
  });

  it('crea, edita y borra, y recarga la lista después', async () => {
    const fetchMock = stubFetch(
      jsonResponse(lunch, 201),
      jsonResponse([lunch]),
      jsonResponse(lunch),
      jsonResponse([lunch]),
      jsonResponse(null, 204),
      jsonResponse([]),
    );
    const { create, update, remove } = useCategoriesStore.getState();

    await create({ name: 'Almuerzo' });
    await update('c1', { name: 'Cena' });
    await remove('c1');

    const calls = fetchMock.mock.calls.map(([url, init]) => [
      init?.method ?? 'GET',
      url,
    ]);
    expect(calls).toEqual([
      ['POST', '/backend/categories'],
      ['GET', '/backend/categories'],
      ['PATCH', '/backend/categories/c1'],
      ['GET', '/backend/categories'],
      ['DELETE', '/backend/categories/c1'],
      ['GET', '/backend/categories'],
    ]);
    expect(useCategoriesStore.getState().items).toEqual([]);
  });

  it('errorMessage usa un texto genérico si no es un Error', () => {
    expect(errorMessage('x')).toBe('No pudimos completar la solicitud.');
    expect(errorMessage(new Error('boom'))).toBe('boom');
  });
});
