import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { shoppingItems } from '@/test/fixtures';
import { jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { ShoppingList } from './ShoppingList';

const WEEK = '2026-11-30';
const RICE = '500 g de arroz';
const CHICKEN = '1,06 kg de pechuga de pollo';

const list = (items = shoppingItems) =>
  jsonResponse({ weekStartDate: WEEK, items });

const saved = () => jsonResponse(null, 204);

const boughtRice = shoppingItems.map((item) =>
  item.name === 'Arroz' ? { ...item, bought: true } : item,
);

describe('ShoppingList', () => {
  beforeEach(() => signIn('USER'));

  it('muestra "Cargando…" mientras pide la lista', () => {
    mockFetch(list());
    render(<ShoppingList />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando…');
  });

  it('agrupa los ingredientes por tipo', async () => {
    mockFetch(list());
    render(<ShoppingList />);

    expect(
      await screen.findByRole('heading', { name: 'Proteínas' }),
    ).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Despensa' })).toBeVisible();
    const proteins = screen.getByRole('heading', { name: 'Proteínas' })
      .parentElement as HTMLElement;
    expect(
      within(proteins).getByRole('checkbox', { name: CHICKEN }),
    ).not.toBeChecked();
  });

  it('muestra la cantidad y el nombre del ingrediente por separado', async () => {
    mockFetch(list());
    render(<ShoppingList />);

    expect(await screen.findByText('pechuga de pollo')).toBeVisible();
    expect(screen.getByText('1,06 kg')).toBeVisible();
  });

  it('si el texto no trae cantidad lo muestra entero', async () => {
    mockFetch(
      list([
        {
          ingredientId: 'ing-9',
          name: 'Sal',
          quantity: 1,
          unit: 'g',
          label: 'Sal',
          type: 'PANTRY',
          bought: false,
        },
      ]),
    );
    render(<ShoppingList />);

    expect(await screen.findByRole('checkbox', { name: 'Sal' })).toBeVisible();
    expect(screen.getByText('Sal')).toBeVisible();
  });

  it('cuenta lo comprado', async () => {
    mockFetch(list());
    render(<ShoppingList />);

    expect(await screen.findByText('0 de 2 comprados')).toBeVisible();
  });

  it('muestra el avance de la compra como barra de progreso', async () => {
    mockFetch(list(boughtRice), saved());
    const user = userEvent.setup();
    render(<ShoppingList />);

    const bar = await screen.findByRole('progressbar', {
      name: 'Avance de la compra',
    });
    expect(bar).toHaveAttribute('aria-valuenow', '1');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '2');
    expect(bar).toHaveAccessibleDescription('');
    expect(bar).toHaveAttribute('aria-valuetext', '1 de 2 comprados');

    await user.click(screen.getByRole('checkbox', { name: CHICKEN }));

    expect(bar).toHaveAttribute('aria-valuenow', '2');
  });

  it('pasa a "Comprados" lo que se marca, sin esperar a la API', async () => {
    const fetchMock = mockFetch(list());
    let finish!: (response: Response) => void;
    fetchMock.mockReturnValueOnce(new Promise((resolve) => (finish = resolve)));
    const user = userEvent.setup();
    render(<ShoppingList />);

    await user.click(await screen.findByRole('checkbox', { name: RICE }));

    expect(screen.getByText('Comprados (1)')).toBeVisible();
    expect(screen.getByText('1 de 2 comprados')).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Despensa' })).toBeNull();
    finish(saved());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(screen.getByText('Comprados (1)')).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('deja desmarcar desde "Comprados"', async () => {
    mockFetch(list(boughtRice), saved());
    const user = userEvent.setup();
    render(<ShoppingList />);
    await user.click(await screen.findByText('Comprados (1)'));

    const bought = screen.getByRole('checkbox', { name: RICE });
    expect(bought).toBeChecked();
    await user.click(bought);

    expect(screen.queryByText(/^Comprados/)).toBeNull();
    expect(screen.getByRole('heading', { name: 'Despensa' })).toBeVisible();
  });

  it('felicita cuando ya se compró todo', async () => {
    mockFetch(list(boughtRice), saved());
    const user = userEvent.setup();
    render(<ShoppingList />);
    await screen.findByText('Comprados (1)');
    expect(screen.queryByText('¡Listo! Ya compraste todo.')).toBeNull();

    await user.click(screen.getByRole('checkbox', { name: CHICKEN }));

    expect(screen.getByText('¡Listo! Ya compraste todo.')).toBeVisible();
    expect(screen.getByText('Comprados (2)')).toBeVisible();
  });

  it('muestra lo que la API ya tenía marcado', async () => {
    mockFetch(list(boughtRice));
    render(<ShoppingList />);

    expect(await screen.findByText('Comprados (1)')).toBeVisible();
    expect(screen.getByText('1 de 2 comprados')).toBeVisible();
  });

  it('si no se pudo guardar, devuelve la casilla y avisa', async () => {
    mockFetch(list(), jsonResponse({ message: 'No está en tu lista' }, 404));
    const user = userEvent.setup();
    render(<ShoppingList />);

    await user.click(await screen.findByRole('checkbox', { name: RICE }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No está en tu lista',
    );
    expect(screen.getByRole('checkbox', { name: RICE })).not.toBeChecked();
    expect(screen.getByText('0 de 2 comprados')).toBeVisible();
    expect(screen.queryByText(/^Comprados/)).toBeNull();
  });

  it('avisa cuando la lista está vacía', async () => {
    mockFetch(list([]));
    render(<ShoppingList />);

    expect(await screen.findByText('Tu lista está vacía')).toBeVisible();
  });

  it('avisa cuando todavía no hay plan', async () => {
    mockFetch(jsonResponse({ message: 'No tienes un plan' }, 404));
    render(<ShoppingList />);

    expect(await screen.findByText('Tu lista está vacía')).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('muestra el error y permite reintentar', async () => {
    mockFetch(jsonResponse({ message: 'Error interno' }, 500), list());
    const user = userEvent.setup();
    render(<ShoppingList />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos conectar con el servidor',
    );
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByRole('checkbox', { name: RICE })).toBeVisible();
  });
});
