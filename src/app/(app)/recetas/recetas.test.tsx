import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { category, makeRecipe, recipeDetail } from '@/test/fixtures';
import { jsonResponse, routeFetch, signIn } from '@/test/helpers';
import { EMPTY_PREFERENCES } from '@/lib/preferences';
import { useMarketStore } from '@/stores/market-store';
import { usePreferencesStore } from '@/stores/preferences-store';
import { useAuthStore } from '@/stores/auth-store';
import { useRecipeListStore } from '@/stores/recipe-list-store';
import RecipesPage from './page';
import RecipeDetailPage from './[id]/page';

let params = { id: 'rec-1' };
vi.mock('next/navigation', () => ({ useParams: () => params }));

const recipes = Array.from({ length: 14 }, (_, index) => makeRecipe(index + 1));

const noRestrictions = { ...EMPTY_PREFERENCES, preferencesCompleted: true };

describe('lista de recetas', () => {
  beforeEach(() => {
    signIn('USER');
    usePreferencesStore.setState({
      preferences: noRestrictions,
      status: 'ready',
    });
  });

  it('muestra la primera página y permite pasar a la siguiente', async () => {
    routeFetch({
      'GET /recipes': jsonResponse(recipes),
      'GET /categories': jsonResponse([category]),
    });
    render(<RecipesPage />);

    expect(await screen.findByText('Receta 1')).toBeVisible();
    expect(screen.getByText('Receta 12')).toBeVisible();
    expect(screen.queryByText('Receta 13')).toBeNull();
    expect(screen.getByText('Receta 1').closest('a')).toHaveAttribute(
      'href',
      '/recetas/rec-1',
    );

    await userEvent.click(
      screen.getByRole('button', { name: 'Página siguiente' }),
    );

    expect(screen.getByText('Receta 13')).toBeVisible();
    expect(screen.getByText('Página 2 de 2')).toBeVisible();
  });

  it('al volver a la lista conserva la búsqueda, la página y la posición', async () => {
    const fetchMock = routeFetch({
      'GET /recipes': jsonResponse(recipes),
      'GET /recipes?search=receta': jsonResponse(recipes),
      'GET /categories': jsonResponse([category]),
    });
    const scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    vi.stubGlobal('scrollY', 640);
    const user = userEvent.setup();
    const first = render(<RecipesPage />);
    await screen.findByText('Receta 1');
    await user.type(
      screen.getByLabelText('Buscar por nombre'),
      'receta{Enter}',
    );
    await screen.findByText('Receta 1');
    await user.click(screen.getByRole('button', { name: 'Página siguiente' }));
    await user.click(screen.getByText('Página 2 de 2'));
    first.unmount();
    fetchMock.mockClear();

    render(<RecipesPage />);

    expect(await screen.findByText('Receta 13')).toBeVisible();
    expect(screen.getByLabelText('Buscar por nombre')).toHaveValue('receta');
    expect(String(fetchMock.mock.calls.map(([url]) => url))).toContain(
      '/recipes?search=receta',
    );
    await waitFor(() => expect(scrollTo).toHaveBeenCalledWith(0, 640));
  });

  it('conserva la página aunque no se haya filtrado nada', async () => {
    routeFetch({
      'GET /recipes': jsonResponse(recipes),
      'GET /categories': jsonResponse([category]),
    });
    const user = userEvent.setup();
    const first = render(<RecipesPage />);
    await screen.findByText('Receta 1');
    await user.click(screen.getByRole('button', { name: 'Página siguiente' }));
    first.unmount();

    render(<RecipesPage />);

    expect(await screen.findByText('Receta 13')).toBeVisible();
  });

  it('deja ver solo las favoritas', async () => {
    routeFetch({
      'GET /recipes': jsonResponse(recipes),
      'GET /categories': jsonResponse([category]),
      'GET /favorites': jsonResponse(['rec-2']),
      'DELETE /favorites/rec-2': jsonResponse({ message: 'No se pudo' }, 400),
    });
    const user = userEvent.setup();
    render(<RecipesPage />);

    await user.click(
      await screen.findByRole('button', { name: 'Favoritas (1)' }),
    );
    expect(screen.getByText('Receta 2')).toBeVisible();
    expect(screen.queryByText('Receta 1')).toBeNull();
    await user.click(
      screen.getByRole('button', { name: 'Favorita: Receta 2' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo');
  });

  it('olvida la búsqueda al cerrar la sesión', () => {
    useRecipeListStore.setState({ page: 3 });
    act(() => useAuthStore.setState({ token: null, user: null }));
    expect(useRecipeListStore.getState().page).toBe(1);
  });

  it('deja mirar las recetas según de dónde vienen', async () => {
    const fetchMock = routeFetch({
      'GET /recipes': jsonResponse([
        makeRecipe(1, { name: 'Hogao (al estilo Ego)' }),
        makeRecipe(2, { name: 'Sancocho (al estilo Yen)' }),
        makeRecipe(3, { name: 'Arepa' }),
        makeRecipe(4, { name: 'Torta (al estilo Carolina)' }),
      ]),
      'GET /recipes?search=arepa': jsonResponse([
        makeRecipe(3, { name: 'Arepa' }),
      ]),
      'GET /categories': jsonResponse([category]),
    });
    const user = userEvent.setup();
    render(<RecipesPage />);

    await user.click(await screen.findByRole('button', { name: /^Yen/ }));
    expect(screen.getByText('Sancocho')).toBeVisible();
    expect(screen.queryByText('Hogao')).toBeNull();
    await user.click(screen.getByRole('button', { name: /^Todas/ }));
    expect(screen.getByText('Hogao')).toBeVisible();
    await user.click(screen.getByRole('button', { name: /^Ego/ }));

    await user.type(screen.getByLabelText('Buscar por nombre'), 'arepa');
    await user.type(screen.getByLabelText('Buscar por nombre'), '{Enter}');

    expect(await screen.findByText('Arepa')).toBeVisible();
    expect(screen.queryByText('¿De dónde vienen?')).toBeNull();
    expect(fetchMock).toHaveBeenCalled();
  });

  it('abre y cierra la hoja de filtros', async () => {
    routeFetch({
      'GET /recipes': jsonResponse([
        makeRecipe(1, { imageUrl: 'https://ejemplo.test/plato.jpg' }),
      ]),
      'GET /categories': jsonResponse([category]),
    });
    const user = userEvent.setup();
    render(<RecipesPage />);
    await screen.findByText('Receta 1');
    expect(screen.queryByRole('dialog')).toBeNull();
    const open = () =>
      user.click(screen.getByRole('button', { name: /^Filtros/ }));

    await open();
    await user.click(screen.getByRole('checkbox', { name: 'Gluten' }));
    // Un toque dentro de la hoja no la cierra; la tecla Escape sí
    await user.click(screen.getByRole('dialog'));
    await user.keyboard('a');
    expect(screen.getByRole('dialog')).toBeVisible();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Filtros (1)' })).toBeVisible();

    await open();
    await user.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    await open();
    await user.click(screen.getByRole('dialog').parentElement!);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('filtra por dieta y por alérgenos excluidos', async () => {
    const fetchMock = routeFetch({
      'GET /recipes': jsonResponse(recipes),
      'GET /categories': jsonResponse([category]),
      'GET /recipes?diet=VEGAN&excludeAllergens=GLUTEN%2CLACTOSE': jsonResponse(
        [makeRecipe(1, { diet: 'VEGAN' })],
      ),
    });
    const user = userEvent.setup();
    render(<RecipesPage />);
    await screen.findByText('Receta 1');
    await user.click(screen.getByRole('button', { name: /^Filtros/ }));

    await user.selectOptions(
      screen.getByLabelText('Dieta'),
      'Vegana (sin ningún producto animal)',
    );
    await user.click(screen.getByRole('checkbox', { name: 'Gluten' }));
    await user.click(screen.getByRole('checkbox', { name: 'Lactosa' }));
    await user.click(screen.getByRole('button', { name: 'Filtrar' }));

    await waitFor(() => expect(screen.queryByText('Receta 2')).toBeNull());
    expect(fetchMock).toHaveBeenCalledWith(
      '/backend/recipes?diet=VEGAN&excludeAllergens=GLUTEN%2CLACTOSE',
      expect.anything(),
    );

    // Desmarcar un alérgeno lo quita de la selección
    await user.click(screen.getByRole('button', { name: /^Filtros/ }));
    await user.click(screen.getByRole('checkbox', { name: 'Gluten' }));
    expect(screen.getByRole('checkbox', { name: 'Gluten' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Lactosa' })).toBeChecked();
  });

  it('envía los filtros a la API y los limpia', async () => {
    const fetchMock = routeFetch({
      'GET /recipes': jsonResponse(recipes),
      'GET /categories': jsonResponse([category]),
      'GET /recipes?search=pollo&categoryId=cat-1&maxPrepTime=20': jsonResponse(
        [makeRecipe(1)],
      ),
    });
    const user = userEvent.setup();
    render(<RecipesPage />);
    await screen.findByText('Receta 1');
    await user.click(screen.getByRole('button', { name: /^Filtros/ }));
    await screen.findByRole('option', { name: category.name });

    await user.type(screen.getByLabelText('Buscar por nombre'), 'pollo');
    await user.selectOptions(screen.getByLabelText('Categoría'), 'cat-1');
    await user.type(screen.getByLabelText('Tiempo máximo (min)'), '20');
    await user.click(screen.getByRole('button', { name: 'Filtrar' }));

    await waitFor(() => expect(screen.queryByText('Receta 2')).toBeNull());
    expect(fetchMock).toHaveBeenCalledWith(
      '/backend/recipes?search=pollo&categoryId=cat-1&maxPrepTime=20',
      expect.anything(),
    );

    await user.click(screen.getByRole('button', { name: /^Filtros/ }));
    await user.click(screen.getByRole('button', { name: 'Limpiar' }));

    expect(await screen.findByText('Receta 2')).toBeVisible();
    expect(screen.getByLabelText('Buscar por nombre')).toHaveValue('');
  });

  it('abre la lista con las restricciones guardadas ya aplicadas', async () => {
    usePreferencesStore.setState({
      preferences: {
        dietPreference: 'VEGETARIAN',
        avoidedAllergens: ['GLUTEN', 'LACTOSE'],
        preferencesCompleted: true,
      },
      status: 'ready',
    });
    const fetchMock = routeFetch({
      'GET /recipes?diet=VEGETARIAN&excludeAllergens=GLUTEN%2CLACTOSE':
        jsonResponse([makeRecipe(1, { diet: 'VEGETARIAN' })]),
      'GET /categories': jsonResponse([category]),
      'GET /recipes': jsonResponse(recipes),
    });
    const user = userEvent.setup();
    render(<RecipesPage />);

    expect(await screen.findByText('Receta 1')).toBeVisible();
    await user.click(screen.getByRole('button', { name: /^Filtros/ }));
    expect(screen.getByLabelText('Dieta')).toHaveValue('VEGETARIAN');
    expect(screen.getByRole('checkbox', { name: 'Gluten' })).toBeChecked();
    expect(
      fetchMock.mock.calls.filter(([url]) => String(url).includes('/recipes')),
    ).toHaveLength(1);

    // Limpiar vuelve a las restricciones guardadas, no a "todo"
    await user.click(screen.getByRole('checkbox', { name: 'Gluten' }));
    await user.click(screen.getByRole('button', { name: 'Limpiar' }));
    await user.click(screen.getByRole('button', { name: /^Filtros/ }));
    expect(screen.getByRole('checkbox', { name: 'Gluten' })).toBeChecked();
  });

  it('espera a las restricciones antes de pedir las recetas', async () => {
    usePreferencesStore.setState({
      preferences: EMPTY_PREFERENCES,
      status: 'loading',
    });
    const fetchMock = routeFetch({
      'GET /recipes': jsonResponse(recipes),
      'GET /categories': jsonResponse([category]),
    });
    render(<RecipesPage />);
    await screen.findByRole('option', {
      name: category.name,
      hidden: true,
    });

    expect(
      fetchMock.mock.calls.some(([url]) => String(url).includes('/recipes')),
    ).toBe(false);

    act(() =>
      usePreferencesStore.setState({
        preferences: noRestrictions,
        status: 'ready',
      }),
    );

    expect(await screen.findByText('Receta 1')).toBeVisible();
  });

  it('el administrador ve todo el catálogo sin esperar restricciones', async () => {
    signIn('ADMIN');
    usePreferencesStore.setState({
      preferences: EMPTY_PREFERENCES,
      status: 'idle',
    });
    routeFetch({
      'GET /recipes': jsonResponse(recipes),
      'GET /categories': jsonResponse([category]),
    });
    render(<RecipesPage />);

    expect(await screen.findByText('Receta 1')).toBeVisible();
  });

  it('avisa cuando no hay recetas', async () => {
    routeFetch({
      'GET /recipes': jsonResponse([]),
      'GET /categories': jsonResponse([]),
    });
    render(<RecipesPage />);

    expect(
      await screen.findByRole('heading', { name: 'No encontramos recetas' }),
    ).toBeVisible();
  });

  it('muestra el error y reintenta', async () => {
    const fetchMock = routeFetch({
      'GET /recipes': jsonResponse({ message: 'Filtro no válido' }, 400),
      'GET /categories': jsonResponse([]),
    });
    render(<RecipesPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Filtro no válido',
    );
    const before = fetchMock.mock.calls.length;
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    await waitFor(() =>
      expect(fetchMock.mock.calls.length).toBeGreaterThan(before),
    );
  });
});

describe('detalle de una receta', () => {
  beforeEach(() => {
    signIn('USER');
    params = { id: 'rec-1' };
  });

  it('abre el modo cocina y vuelve a la receta', async () => {
    routeFetch({
      'GET /recipes/rec-1': jsonResponse({
        ...recipeDetail,
        instructions: '1. Picar\n2. Servir',
      }),
    });
    const user = userEvent.setup();
    render(<RecipeDetailPage />);

    await user.click(await screen.findByRole('button', { name: 'Cocinar' }));
    expect(screen.getByRole('dialog', { name: /Cocinando/ })).toBeVisible();
    await user.click(
      screen.getByRole('button', { name: 'Salir del modo cocina' }),
    );
    expect(screen.queryByRole('dialog', { name: /Cocinando/ })).toBeNull();
  });

  it('muestra los macros y los ingredientes', async () => {
    routeFetch({ 'GET /recipes/rec-1': jsonResponse(recipeDetail) });
    render(<RecipeDetailPage />);

    expect(
      await screen.findByRole('heading', { name: 'Pollo con arroz' }),
    ).toBeVisible();
    expect(screen.getByText('Clásico y sencillo')).toBeVisible();
    const lines = within(
      screen.getByRole('region', { name: 'Ingredientes' }),
    ).getAllByRole('listitem');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toHaveTextContent('Pechuga de pollo');
    expect(lines[0]).toHaveTextContent('400 g');
    expect(
      screen.getByRole('link', { name: /Volver a recetas/ }),
    ).toHaveAttribute('href', '/recetas');
    const steps = within(
      screen.getByRole('region', { name: 'Preparación' }),
    ).getAllByRole('listitem');
    expect(steps.map((step) => step.textContent)).toEqual([
      'Sellar el pollo.',
      'Cocinar con el arroz.',
    ]);
  });

  it('muestra la foto de la receta', async () => {
    routeFetch({
      'GET /recipes/rec-1': jsonResponse({
        ...recipeDetail,
        imageUrl: 'https://ejemplo.test/plato.jpg',
      }),
    });
    const { container } = render(<RecipeDetailPage />);

    await screen.findByRole('heading', { name: 'Pollo con arroz' });
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      'https://ejemplo.test/plato.jpg',
    );
  });

  it('muestra la dieta y los alérgenos de la receta', async () => {
    routeFetch({
      'GET /recipes/rec-1': jsonResponse({
        ...recipeDetail,
        diet: 'VEGETARIAN',
        allergens: ['EGG', 'GLUTEN'],
      }),
    });
    render(<RecipeDetailPage />);

    expect(await screen.findByText('Vegetariana')).toBeVisible();
    expect(screen.getByText('Contiene: Huevo, Gluten')).toBeVisible();
  });

  it('da crédito a las fotos de Wikimedia Commons', async () => {
    routeFetch({
      'GET /recipes/rec-1': jsonResponse({
        ...recipeDetail,
        imageUrl:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Plato.jpg/960px-Plato.jpg',
      }),
    });
    render(<RecipeDetailPage />);

    expect(
      await screen.findByRole('link', { name: 'Foto: Wikimedia Commons' }),
    ).toHaveAttribute(
      'href',
      'https://commons.wikimedia.org/wiki/File:Plato.jpg',
    );
  });

  it('sin paso a paso no muestra la sección de preparación', async () => {
    routeFetch({
      'GET /recipes/rec-1': jsonResponse({
        ...recipeDetail,
        instructions: null,
      }),
    });
    render(<RecipeDetailPage />);

    await screen.findByRole('heading', { name: 'Pollo con arroz' });
    expect(screen.queryByRole('region', { name: 'Preparación' })).toBeNull();
  });

  it('permite ver los ingredientes en tazas según el peso de cada uno', async () => {
    const detail = {
      ...recipeDetail,
      servingSize: 2,
      ingredients: [
        {
          ingredientId: 'a',
          name: 'Harina de trigo',
          quantity: 240,
          unit: 'g' as const,
          gramsPerCup: 120,
        },
        {
          ingredientId: 'b',
          name: 'Arroz blanco',
          quantity: 190,
          unit: 'g' as const,
          gramsPerCup: 190,
        },
        {
          ingredientId: 'c',
          name: 'Leche',
          quantity: 120,
          unit: 'ml' as const,
          gramsPerCup: 245,
        },
        {
          ingredientId: 'd',
          name: 'Pechuga de pollo',
          quantity: 400,
          unit: 'g' as const,
          gramsPerCup: null,
        },
        {
          ingredientId: 'e',
          name: 'Huevo',
          quantity: 2,
          unit: 'unidad' as const,
          gramsPerCup: null,
        },
      ],
    };
    routeFetch({ 'GET /recipes/rec-1': jsonResponse(detail) });
    const user = userEvent.setup();
    render(<RecipeDetailPage />);
    await screen.findByRole('heading', { name: 'Pollo con arroz' });
    const lines = () =>
      within(screen.getByRole('region', { name: 'Ingredientes' })).getAllByRole(
        'listitem',
      );

    // Empieza en gramos
    expect(lines()[0]).toHaveTextContent('240 g');
    expect(screen.getByRole('button', { name: 'Gramos' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.queryByText(/Tazas de 240 ml/)).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Tazas' }));

    // Cada ingrediente pesa distinto: 240 g de harina son 2 tazas; 190 g de arroz, 1 taza
    expect(lines()[0]).toHaveTextContent('2 tazas');
    expect(lines()[1]).toHaveTextContent('1 taza');
    expect(lines()[2]).toHaveTextContent('½ taza');
    // Lo que no se mide en tazas queda como estaba
    expect(lines()[3]).toHaveTextContent('400 g');
    expect(lines()[4]).toHaveTextContent('2 unidad');
    expect(screen.getByText(/Tazas de 240 ml/)).toBeVisible();

    // Al cambiar las porciones también se recalculan las tazas
    await user.click(screen.getByRole('button', { name: 'Más porciones' }));
    expect(lines()[0]).toHaveTextContent('3 tazas');

    await user.click(screen.getByRole('button', { name: 'Gramos' }));
    expect(lines()[0]).toHaveTextContent('360 g');
  });

  it('escala las cantidades al cambiar las porciones y los macros no cambian', async () => {
    routeFetch({ 'GET /recipes/rec-1': jsonResponse(recipeDetail) });
    render(<RecipeDetailPage />);
    await screen.findByRole('heading', { name: 'Pollo con arroz' });
    expect(screen.getByText('Para 2 porciones')).toBeVisible();
    const lines = () =>
      within(screen.getByRole('region', { name: 'Ingredientes' })).getAllByRole(
        'listitem',
      );

    await userEvent.click(
      screen.getByRole('button', { name: 'Más porciones' }),
    );

    expect(screen.getByText('Para 3 porciones')).toBeVisible();
    expect(lines()[0]).toHaveTextContent('600 g');
    expect(lines()[1]).toHaveTextContent('3 unidad');

    await userEvent.click(
      screen.getByRole('button', { name: 'Menos porciones' }),
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Menos porciones' }),
    );

    expect(screen.getByText('Para 1 porción')).toBeVisible();
    expect(lines()[0]).toHaveTextContent('200 g');
    expect(
      screen.getByRole('button', { name: 'Menos porciones' }),
    ).toBeDisabled();
  });

  it('funciona con una receta sin descripción', async () => {
    routeFetch({
      'GET /recipes/rec-1': jsonResponse({
        ...recipeDetail,
        description: null,
      }),
    });
    render(<RecipeDetailPage />);

    expect(
      await screen.findByRole('heading', { name: 'Pollo con arroz' }),
    ).toBeVisible();
    expect(screen.queryByText('Clásico y sencillo')).toBeNull();
  });

  it('muestra el error si la receta no existe', async () => {
    params = { id: 'nada' };
    routeFetch({
      'GET /recipes/nada': jsonResponse(
        { message: 'Receta no encontrada' },
        404,
      ),
    });
    render(<RecipeDetailPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Receta no encontrada',
    );
    expect(screen.queryByText('Cargando…')).toBeNull();
  });

  it('indica que está cargando', () => {
    routeFetch({ 'GET /recipes/rec-1': jsonResponse(recipeDetail) });
    render(<RecipeDetailPage />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando');
  });

  it('agrega la receta al mercado y después ofrece verlo', async () => {
    useMarketStore.getState().clear();
    routeFetch({ 'GET /recipes/rec-1': jsonResponse(recipeDetail) });
    const user = userEvent.setup();
    render(<RecipeDetailPage />);

    await user.click(
      await screen.findByRole('button', { name: 'Agregar al mercado' }),
    );

    expect(screen.getByRole('link', { name: /En tu mercado/ })).toHaveAttribute(
      'href',
      '/mercado',
    );
    useMarketStore.getState().clear();
  });

  it('el administrador sube la foto y se ve de una vez', async () => {
    signIn('ADMIN');
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn().mockResolvedValue({ width: 100, height: 100 }),
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage: vi.fn(),
    } as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
      'data:image/jpeg;base64,abcd',
    );
    routeFetch({
      'GET /recipes/rec-1': jsonResponse(recipeDetail),
      'PUT /recipes/rec-1/photo': jsonResponse({ imageUrl: '/photos/nueva' }),
    });
    const { container } = render(<RecipeDetailPage />);

    await userEvent.upload(
      await screen.findByLabelText('Subir foto'),
      new File(['x'], 'plato.png', { type: 'image/png' }),
    );

    await waitFor(() =>
      expect(container.querySelector('img')).toHaveAttribute(
        'src',
        '/backend/photos/nueva',
      ),
    );
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('el administrador no ve el botón del mercado', async () => {
    signIn('ADMIN');
    routeFetch({ 'GET /recipes/rec-1': jsonResponse(recipeDetail) });
    render(<RecipeDetailPage />);

    await screen.findByRole('heading', { name: 'Pollo con arroz' });
    expect(
      screen.queryByRole('button', { name: 'Agregar al mercado' }),
    ).toBeNull();
  });
});
