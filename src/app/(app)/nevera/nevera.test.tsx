import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { chicken, rice, suggestions } from '@/test/fixtures';
import { jsonResponse, routeFetch, signIn } from '@/test/helpers';
import FridgePage from './page';

const inFridge = { ingredientId: chicken.id, name: chicken.name };

const card = (name: string) => screen.findByRole('button', { name });

describe('nevera', () => {
  beforeEach(() => signIn('USER'));

  it('marca lo que ya está en la nevera y muestra las sugerencias', async () => {
    routeFetch({
      'GET /fridge': jsonResponse([inFridge]),
      'GET /ingredients': jsonResponse([chicken, rice]),
      'GET /fridge/suggestions?maxMissing=0': jsonResponse(suggestions),
    });
    render(<FridgePage />);

    expect(await card(chicken.name)).toHaveAttribute('aria-pressed', 'true');
    expect(await card(rice.name)).toHaveAttribute('aria-pressed', 'false');
    expect(await screen.findByText('Puedes prepararla ya')).toBeVisible();
    expect(screen.getByText('Tienes 1 de 3 ingredientes')).toBeVisible();
    expect(screen.getByText('Te falta: Curry, Leche de coco')).toBeVisible();
    expect(
      screen.getByRole('link', { name: 'Pollo con arroz' }),
    ).toHaveAttribute('href', '/recetas/rec-1');
    expect(screen.getByText(/Tienes 1 ingrediente\./)).toBeVisible();
  });

  it('con la nevera vacía cuenta cero ingredientes', async () => {
    routeFetch({
      'GET /fridge': jsonResponse([]),
      'GET /ingredients': jsonResponse([chicken]),
      'GET /fridge/suggestions?maxMissing=0': jsonResponse([]),
    });
    render(<FridgePage />);

    await card(chicken.name);

    expect(screen.getByText(/Tienes 0 ingredientes\./)).toBeVisible();
  });

  it('tocar una tarjeta agrega el ingrediente y actualiza las sugerencias', async () => {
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
    render(<FridgePage />);

    await userEvent.click(await card(rice.name));

    expect(
      await screen.findByText(`${rice.name} se agregó a tu nevera`),
    ).toBeInTheDocument();
    await waitFor(async () =>
      expect(await card(rice.name)).toHaveAttribute('aria-pressed', 'true'),
    );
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
    render(<FridgePage />);

    await userEvent.click(await card(chicken.name));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El ingrediente ya está en la nevera',
    );
  });

  it('tocar una tarjeta marcada la quita de la nevera', async () => {
    routeFetch({
      'GET /fridge': jsonResponse([inFridge]),
      'DELETE /fridge/ing-1': jsonResponse(null, 204),
      'GET /ingredients': jsonResponse([chicken]),
      'GET /fridge/suggestions?maxMissing=0': jsonResponse([]),
    });
    render(<FridgePage />);
    await waitFor(async () =>
      expect(await card(chicken.name)).toHaveAttribute('aria-pressed', 'true'),
    );

    await userEvent.click(await card(chicken.name));

    expect(
      await screen.findByText(`${chicken.name} salió de tu nevera`),
    ).toBeInTheDocument();
    await waitFor(async () =>
      expect(await card(chicken.name)).toHaveAttribute('aria-pressed', 'false'),
    );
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

  it('avisa si el catálogo no tiene ingredientes', async () => {
    routeFetch({
      'GET /fridge': jsonResponse([]),
      'GET /ingredients': jsonResponse([]),
      'GET /fridge/suggestions?maxMissing=0': jsonResponse([]),
    });
    render(<FridgePage />);

    expect(
      await screen.findByRole('heading', { name: 'No hay ingredientes' }),
    ).toBeVisible();
  });

  it('muestra los errores de carga de la nevera y de las sugerencias', async () => {
    routeFetch({
      'GET /fridge': jsonResponse({ message: 'Nevera no disponible' }, 400),
      'GET /ingredients': jsonResponse([chicken]),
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

  it('muestra el error del catálogo y permite reintentar', async () => {
    let attempts = 0;
    routeFetch({
      'GET /fridge': jsonResponse([]),
      'GET /ingredients': () =>
        ++attempts === 1
          ? jsonResponse({ message: 'Catálogo caído' }, 400)
          : jsonResponse([chicken]),
      'GET /fridge/suggestions?maxMissing=0': jsonResponse([]),
    });
    render(<FridgePage />);

    expect(await screen.findByText('Catálogo caído')).toBeVisible();
    await userEvent.click(
      screen.getAllByRole('button', { name: 'Reintentar' })[0],
    );

    expect(await card(chicken.name)).toBeVisible();
  });
});
