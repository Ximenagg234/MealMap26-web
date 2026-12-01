import { beforeEach, describe, expect, it } from 'vitest';
import { shoppingItems } from '@/test/fixtures';
import { jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { useShoppingListStore } from './shopping-list-store';

describe('store de la lista de compras', () => {
  beforeEach(() => signIn('USER'));

  it('empieza vacía y sin cargar', () => {
    expect(useShoppingListStore.getState()).toMatchObject({
      weekStartDate: null,
      items: [],
      status: 'idle',
      error: null,
    });
  });

  it('carga los ingredientes de la semana', async () => {
    const fetchMock = mockFetch(
      jsonResponse({ weekStartDate: '2026-11-30', items: shoppingItems }),
    );

    await useShoppingListStore.getState().load();

    expect(fetchMock.mock.calls[0][0]).toBe('/backend/meal-plan/shopping-list');
    expect(useShoppingListStore.getState()).toMatchObject({
      weekStartDate: '2026-11-30',
      items: shoppingItems,
      status: 'ready',
    });
  });

  it('trata un 404 (sin plan) como una lista vacía y no como un error', async () => {
    mockFetch(jsonResponse({ message: 'No tienes un plan' }, 404));

    await useShoppingListStore.getState().load();

    expect(useShoppingListStore.getState()).toMatchObject({
      weekStartDate: null,
      items: [],
      status: 'ready',
      error: null,
    });
  });

  it('guarda el error de cualquier otra respuesta', async () => {
    mockFetch(jsonResponse({ message: 'Sesión vencida' }, 403));

    await useShoppingListStore.getState().load();

    expect(useShoppingListStore.getState()).toMatchObject({
      items: [],
      status: 'error',
      error: 'Sesión vencida',
    });
  });

  it('olvida la lista anterior al volver a cargar', async () => {
    useShoppingListStore.setState({
      weekStartDate: '2026-11-30',
      items: shoppingItems,
      status: 'ready',
    });
    mockFetch(jsonResponse({ message: 'Sesión vencida' }, 403));

    await useShoppingListStore.getState().load();

    expect(useShoppingListStore.getState().items).toEqual([]);
    expect(useShoppingListStore.getState().weekStartDate).toBeNull();
  });
});
