import { render, screen, waitFor } from '@testing-library/react';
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
      'GET /recipes?search=pollo': jsonResponse([recipe]),
      [`GET /recipes/${recipe.id}`]: jsonResponse(recipeDetail),
    });
    const user = userEvent.setup();
    render(<MarketPage />);

    await user.type(
      screen.getByLabelText('Buscar una receta para agregar'),
      'pollo',
    );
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
        name: 'Quitar Pollo con arroz del mercado',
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
      'GET /recipes?search=pollo': jsonResponse([recipe]),
      [`GET /recipes/${recipe.id}`]: jsonResponse({ message: 'Falló' }, 500),
    });
    const user = userEvent.setup();
    render(<MarketPage />);

    await user.type(
      screen.getByLabelText('Buscar una receta para agregar'),
      'pollo',
    );
    await user.click(
      await screen.findByRole('button', {
        name: 'Agregar Pollo con arroz al mercado',
      }),
    );

    await waitFor(() => expect(screen.getByRole('alert')).toBeVisible());
  });
});
