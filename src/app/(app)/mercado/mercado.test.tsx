import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { resetCatalogStores } from '@/stores/catalog-stores';
import { useFridgeStore } from '@/stores/fridge-store';
import { useMarketStore } from '@/stores/market-store';
import { chicken, makeRecipe, recipeDetail } from '@/test/fixtures';
import { jsonResponse, routeFetch, signIn } from '@/test/helpers';
import MarketPage from './page';

const recipe = makeRecipe(1, { name: 'Pollo con arroz' });

describe('mercado', () => {
  beforeEach(() => {
    signIn('USER');
    resetCatalogStores();
    useFridgeStore.setState(useFridgeStore.getInitialState(), true);
    useMarketStore.getState().clear();
  });

  it('sin recetas muestra el estado vacío', async () => {
    routeFetch({ 'GET /fridge': jsonResponse([]) });
    render(<MarketPage />);

    expect(await screen.findByText('Aún no eliges recetas')).toBeVisible();
  });

  it('agrega una receta, arma la lista y separa lo que ya hay en la nevera', async () => {
    routeFetch({
      'GET /fridge': jsonResponse([
        { ingredientId: chicken.id, name: chicken.name },
      ]),
      'GET /recipes': jsonResponse([recipe]),
      [`GET /recipes/${recipe.id}`]: jsonResponse(recipeDetail),
    });
    const user = userEvent.setup();
    render(<MarketPage />);

    await user.click(screen.getByRole('button', { name: /Almuerzo/ }));
    await user.click(
      await screen.findByRole('button', {
        name: 'Agregar Pollo con arroz al mercado',
      }),
    );

    expect(await screen.findByText('Lista de compras (1)')).toBeVisible();
    expect(screen.getByText('Ya los tienes en la nevera')).toBeVisible();
    expect(screen.getByText(chicken.name)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Más niños' }));
    await user.click(screen.getByRole('button', { name: 'Más adultos' }));
    await user.click(screen.getByRole('button', { name: 'Menos niños' }));
    await user.click(screen.getByRole('button', { name: 'Tazas' }));
    const row = screen.getByRole('checkbox');
    await user.click(row);
    expect(row).toBeChecked();

    await user.click(
      screen.getByRole('button', {
        name: 'Sacar Pollo con arroz de la lista',
      }),
    );
    expect(await screen.findByText('Aún no eliges recetas')).toBeVisible();
  });

  it('si ya tiene todo en la nevera lo avisa y permite vaciar', async () => {
    routeFetch({
      'GET /fridge': jsonResponse(
        recipeDetail.ingredients.map((line) => ({
          ingredientId: line.ingredientId,
          name: line.name,
        })),
      ),
    });
    useMarketStore.getState().add(recipeDetail);
    const user = userEvent.setup();
    render(<MarketPage />);

    expect(
      await screen.findByText(
        '¡Ya tienes todo en la nevera para estas recetas!',
      ),
    ).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Vaciar mercado' }));
    expect(await screen.findByText('Aún no eliges recetas')).toBeVisible();
  });

  it('muestra el error si no se puede traer la receta', async () => {
    routeFetch({
      'GET /fridge': jsonResponse([]),
      'GET /recipes': jsonResponse([recipe]),
      [`GET /recipes/${recipe.id}`]: jsonResponse({ message: 'Falló' }, 500),
    });
    const user = userEvent.setup();
    render(<MarketPage />);

    await user.click(screen.getByRole('button', { name: /Almuerzo/ }));
    await user.click(
      await screen.findByRole('button', {
        name: 'Agregar Pollo con arroz al mercado',
      }),
    );

    await waitFor(() => expect(screen.getByRole('alert')).toBeVisible());
  });

  it('despliega cada comida, filtra, pagina y permite quitar desde la lista', async () => {
    const many = Array.from({ length: 15 }, (_, index) =>
      makeRecipe(index + 1, { name: `Plato ${index + 1} (al estilo Ego)` }),
    );
    const soup = makeRecipe(40, {
      name: 'Ajiaco',
      category: { ...recipe.category, name: 'Sopas y cremas' },
    });
    routeFetch({
      'GET /fridge': jsonResponse([]),
      'GET /recipes/rec-40': jsonResponse({
        ...recipeDetail,
        id: 'rec-40',
        name: 'Ajiaco',
      }),
      'GET /recipes': jsonResponse([soup, ...many]),
      'GET /recipes/rec-1': jsonResponse({
        ...recipeDetail,
        name: many[0].name,
      }),
    });
    const user = userEvent.setup();
    render(<MarketPage />);

    const lunch = screen.getByRole('button', { name: /Almuerzo/ });
    await user.click(lunch);
    const region = within(
      screen.getByRole('region', { name: 'Recetas de Almuerzo' }),
    );
    await user.click(
      await region.findByRole('button', { name: 'Ver más (4)' }),
    );
    expect(region.getByText('Ajiaco')).toBeVisible();

    await user.click(region.getByRole('button', { name: 'Sopas y cremas' }));
    expect(region.getAllByRole('listitem')).toHaveLength(1);
    await user.click(region.getByRole('button', { name: 'Todas' }));
    await user.type(region.getByLabelText('Buscar en Almuerzo'), 'zzz');
    expect(
      region.getByText('No encontramos recetas con ese filtro.'),
    ).toBeVisible();
    await user.clear(region.getByLabelText('Buscar en Almuerzo'));

    const label = 'Plato 1, al estilo Ego';
    await user.click(
      region.getByRole('button', { name: `Agregar ${label} al mercado` }),
    );
    expect(await screen.findByText('1 elegida')).toBeVisible();
    await user.click(
      region.getByRole('button', { name: 'Agregar Ajiaco al mercado' }),
    );
    expect(await screen.findByText('2 elegidas')).toBeVisible();
    await user.click(
      region.getByRole('button', { name: 'Quitar Ajiaco del mercado' }),
    );
    await user.click(
      region.getByRole('button', { name: `Quitar ${label} del mercado` }),
    );
    expect(screen.queryByText('1 elegida')).toBeNull();

    await user.click(lunch);
    expect(
      screen.queryByRole('region', { name: 'Recetas de Almuerzo' }),
    ).toBeNull();
  });

  it('agrupa en "Otras" las recetas guardadas sin comida y reintenta si falla', async () => {
    routeFetch({
      'GET /fridge': jsonResponse([]),
      'GET /recipes': jsonResponse({ message: 'Falló' }, 500),
    });
    useMarketStore.getState().add(recipeDetail);
    useMarketStore.setState((state) => ({
      picks: state.picks.map((pick) => ({ ...pick, meal: undefined })),
    }));
    const user = userEvent.setup();
    render(<MarketPage />);

    expect(screen.getByRole('heading', { name: 'Otras' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: /Desayuno/ }));
    await user.click(await screen.findByRole('button', { name: 'Reintentar' }));
    expect(
      await screen.findByRole('button', { name: 'Reintentar' }),
    ).toBeVisible();
  });
});
