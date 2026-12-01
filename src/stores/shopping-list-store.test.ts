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

  describe('toggleBought', () => {
    const [rice, chicken] = shoppingItems;

    beforeEach(() =>
      useShoppingListStore.setState({
        weekStartDate: '2026-11-30',
        items: shoppingItems,
        status: 'ready',
      }),
    );

    const boughtOf = (name: string) =>
      useShoppingListStore.getState().items.find((item) => item.name === name)
        ?.bought;

    it('marca la línea al instante y la guarda en la API', async () => {
      const fetchMock = mockFetch(jsonResponse(null, 204));

      const saving = useShoppingListStore.getState().toggleBought(rice);

      expect(boughtOf('Arroz')).toBe(true);
      await saving;
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe('/backend/meal-plan/shopping-list/bought');
      expect(init?.method).toBe('PATCH');
      expect(JSON.parse(String(init?.body))).toEqual({
        ingredientId: 'ing-2',
        unit: 'g',
        bought: true,
      });
      expect(boughtOf('Arroz')).toBe(true);
      expect(boughtOf('Pechuga de pollo')).toBe(false);
      expect(useShoppingListStore.getState().toggleError).toBeNull();
    });

    it('desmarca una línea que ya estaba comprada', async () => {
      const fetchMock = mockFetch(jsonResponse(null, 204));
      useShoppingListStore.setState({
        items: [{ ...rice, bought: true }, chicken],
      });

      await useShoppingListStore
        .getState()
        .toggleBought({ ...rice, bought: true });

      expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
        ingredientId: 'ing-2',
        unit: 'g',
        bought: false,
      });
      expect(boughtOf('Arroz')).toBe(false);
    });

    it('solo cambia la línea con el mismo ingrediente y la misma unidad', async () => {
      mockFetch(jsonResponse(null, 204));
      const sameInUnits = { ...rice, unit: 'unidad' as const };
      useShoppingListStore.setState({ items: [rice, sameInUnits] });

      await useShoppingListStore.getState().toggleBought(rice);

      const [grams, units] = useShoppingListStore.getState().items;
      expect(grams.bought).toBe(true);
      expect(units.bought).toBe(false);
    });

    it('si la API falla deja la línea como estaba y guarda el error', async () => {
      mockFetch(jsonResponse({ message: 'No está en tu lista' }, 404));

      await useShoppingListStore.getState().toggleBought(rice);

      expect(boughtOf('Arroz')).toBe(false);
      expect(useShoppingListStore.getState().toggleError).toBe(
        'No está en tu lista',
      );
    });

    it('olvida el error anterior al volver a marcar y al recargar', async () => {
      useShoppingListStore.setState({ toggleError: 'Falló antes' });
      mockFetch(jsonResponse(null, 204), jsonResponse({ items: [] }, 404));

      await useShoppingListStore.getState().toggleBought(rice);
      expect(useShoppingListStore.getState().toggleError).toBeNull();

      useShoppingListStore.setState({ toggleError: 'Falló otra vez' });
      await useShoppingListStore.getState().load();
      expect(useShoppingListStore.getState().toggleError).toBeNull();
    });
  });
});
