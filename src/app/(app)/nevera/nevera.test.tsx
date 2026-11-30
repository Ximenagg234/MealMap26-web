import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { chicken, rice, suggestions } from '@/test/fixtures';
import { jsonResponse, routeFetch, signIn } from '@/test/helpers';
import FridgePage from './page';

const inFridge = { ingredientId: chicken.id, name: chicken.name };

describe('nevera', () => {
  beforeEach(() => signIn('USER'));

  it('muestra la nevera, las sugerencias y lo que falta', async () => {
    routeFetch({
      'GET /fridge': jsonResponse([inFridge]),
      'GET /ingredients': jsonResponse([chicken, rice]),
      'GET /fridge/suggestions?maxMissing=0': jsonResponse(suggestions),
    });
    render(<FridgePage />);

    expect(await screen.findByText('Puedes prepararla ya')).toBeVisible();
    expect(screen.getByText('Tienes 1 de 3 ingredientes')).toBeVisible();
    expect(screen.getByText('Te falta: Curry, Leche de coco')).toBeVisible();
    expect(
      screen.getByRole('link', { name: 'Pollo con arroz' }),
    ).toHaveAttribute('href', '/recetas/rec-1');
    const list = screen.getByRole('region', { name: 'En tu nevera' });
    expect(within(list).getByText(chicken.name)).toBeVisible();
  });

  it('solo ofrece los ingredientes que aún no están en la nevera', async () => {
    routeFetch({
      'GET /fridge': jsonResponse([inFridge]),
      'GET /ingredients': jsonResponse([chicken, rice]),
      'GET /fridge/suggestions?maxMissing=0': jsonResponse([]),
    });
    render(<FridgePage />);

    expect(
      await screen.findByRole('option', { name: rice.name }),
    ).toBeVisible();
    expect(screen.queryByRole('option', { name: chicken.name })).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Agregar a la nevera' }),
    ).toBeDisabled();
  });

  it('agrega un ingrediente y actualiza las sugerencias', async () => {
    let fridge = [inFridge];
    const fetchMock = routeFetch({
      'GET /fridge': () => jsonResponse(fridge),
      'POST /fridge': () => {
        fridge = [inFridge, { ingredientId: rice.id, name: rice.name }];
        return jsonResponse(fridge[1], 201);
      },
      'GET /ingredients': jsonResponse([chicken, rice]),
      'GET /fridge/suggestions?maxMissing=0': jsonResponse([]),
    });
    const user = userEvent.setup();
    render(<FridgePage />);
    await screen.findByRole('option', { name: rice.name });

    await user.selectOptions(screen.getByLabelText('Ingrediente'), rice.id);
    await user.click(
      screen.getByRole('button', { name: 'Agregar a la nevera' }),
    );

    expect(
      await screen.findByText('Ingrediente agregado a tu nevera'),
    ).toBeVisible();
    expect(
      within(screen.getByRole('region', { name: 'En tu nevera' })).getByText(
        rice.name,
      ),
    ).toBeVisible();
    expect(
      fetchMock.mock.calls.filter(([url]) =>
        String(url).includes('suggestions'),
      ).length,
    ).toBeGreaterThan(1);
  });

  it('muestra el error de la API al agregar', async () => {
    routeFetch({
      'GET /fridge': jsonResponse([]),
      'POST /fridge': jsonResponse(
        { message: 'El ingrediente ya está en la nevera' },
        409,
      ),
      'GET /ingredients': jsonResponse([chicken]),
      'GET /fridge/suggestions?maxMissing=0': jsonResponse([]),
    });
    const user = userEvent.setup();
    render(<FridgePage />);
    await screen.findByRole('option', { name: chicken.name });

    await user.selectOptions(screen.getByLabelText('Ingrediente'), chicken.id);
    await user.click(
      screen.getByRole('button', { name: 'Agregar a la nevera' }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El ingrediente ya está en la nevera',
    );
  });

  it('quita un ingrediente', async () => {
    routeFetch({
      'GET /fridge': jsonResponse([inFridge]),
      'DELETE /fridge/ing-1': jsonResponse(null, 204),
      'GET /ingredients': jsonResponse([chicken]),
      'GET /fridge/suggestions?maxMissing=0': jsonResponse([]),
    });
    render(<FridgePage />);

    await userEvent.click(
      await screen.findByRole('button', { name: `Quitar ${chicken.name}` }),
    );

    expect(
      await screen.findByText(`${chicken.name} salió de tu nevera`),
    ).toBeVisible();
    expect(
      await screen.findByRole('heading', { name: 'Tu nevera está vacía' }),
    ).toBeVisible();
  });

  it('pide más sugerencias si se permite que falten ingredientes', async () => {
    const fetchMock = routeFetch({
      'GET /fridge': jsonResponse([inFridge]),
      'GET /ingredients': jsonResponse([chicken]),
      'GET /fridge/suggestions?maxMissing=0': jsonResponse([]),
      'GET /fridge/suggestions?maxMissing=2': jsonResponse(suggestions),
    });
    render(<FridgePage />);
    await screen.findByRole('heading', { name: 'Sin sugerencias' });

    await userEvent.selectOptions(
      screen.getByLabelText('Ingredientes que pueden faltar'),
      '2',
    );

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        '/backend/fridge/suggestions?maxMissing=2',
        expect.anything(),
      ),
    );
    expect(await screen.findByText('Pollo al curry')).toBeVisible();
  });

  it('muestra los errores de carga y reintenta', async () => {
    routeFetch({
      'GET /fridge': jsonResponse({ message: 'Nevera no disponible' }, 400),
      'GET /ingredients': jsonResponse([]),
      'GET /fridge/suggestions?maxMissing=0': jsonResponse(
        { message: 'Sugerencias no disponibles' },
        400,
      ),
    });
    render(<FridgePage />);

    expect(await screen.findByText('Nevera no disponible')).toBeVisible();
    expect(await screen.findByText('Sugerencias no disponibles')).toBeVisible();
    const retries = screen.getAllByRole('button', { name: 'Reintentar' });
    expect(retries).toHaveLength(2);
    await userEvent.click(retries[0]);
    await userEvent.click(retries[1]);
  });
});
