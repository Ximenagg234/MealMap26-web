import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { category, makeRecipe, recipeDetail } from '@/test/fixtures';
import { jsonResponse, routeFetch, signIn } from '@/test/helpers';
import RecipesPage from './page';
import RecipeDetailPage from './[id]/page';

let params = { id: 'rec-1' };
vi.mock('next/navigation', () => ({ useParams: () => params }));

const recipes = Array.from({ length: 8 }, (_, index) => makeRecipe(index + 1));

describe('lista de recetas', () => {
  beforeEach(() => signIn('USER'));

  it('muestra la primera página y permite pasar a la siguiente', async () => {
    routeFetch({
      'GET /recipes': jsonResponse(recipes),
      'GET /categories': jsonResponse([category]),
    });
    render(<RecipesPage />);

    expect(await screen.findByText('Receta 1')).toBeVisible();
    expect(screen.queryByText('Receta 7')).toBeNull();
    expect(screen.getByRole('link', { name: /Receta 1/ })).toHaveAttribute(
      'href',
      '/recetas/rec-1',
    );

    await userEvent.click(
      screen.getByRole('button', { name: 'Página siguiente' }),
    );

    expect(screen.getByText('Receta 7')).toBeVisible();
    expect(screen.getByText('Página 2 de 2')).toBeVisible();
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

    await user.click(screen.getByRole('button', { name: 'Limpiar' }));

    expect(await screen.findByText('Receta 2')).toBeVisible();
    expect(screen.getByLabelText('Buscar por nombre')).toHaveValue('');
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
});
