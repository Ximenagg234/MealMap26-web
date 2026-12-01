import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAuthStore } from '@/stores/auth-store';
import { useBoughtStore } from '@/stores/bought-store';
import { shoppingItems } from '@/test/fixtures';
import { jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { ShoppingList } from './ShoppingList';

const WEEK = '2026-11-30';
const KEY = `user-1:${WEEK}`;
const RICE = '500 g de arroz';
const CHICKEN = '1,06 kg de pechuga de pollo';

const list = (items = shoppingItems) =>
  jsonResponse({ weekStartDate: WEEK, items });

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

  it('resalta la cantidad y deja el nombre del ingrediente aparte', async () => {
    mockFetch(list());
    render(<ShoppingList />);

    expect(await screen.findByText('pechuga de pollo')).toBeVisible();
    expect(screen.getByText('1,06 kg')).toHaveClass('text-focus');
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

  it('pasa a "Comprados" lo que se marca y lo recuerda', async () => {
    mockFetch(list());
    const user = userEvent.setup();
    render(<ShoppingList />);

    await user.click(await screen.findByRole('checkbox', { name: RICE }));

    expect(screen.getByText('Comprados (1)')).toBeVisible();
    expect(screen.getByText('1 de 2 comprados')).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Despensa' })).toBeNull();
    expect(useBoughtStore.getState().bought[KEY]).toEqual(['ing-2']);
  });

  it('deja desmarcar desde "Comprados"', async () => {
    mockFetch(list());
    const user = userEvent.setup();
    render(<ShoppingList />);
    await user.click(await screen.findByRole('checkbox', { name: RICE }));
    await user.click(screen.getByText('Comprados (1)'));

    const bought = screen.getByRole('checkbox', { name: RICE });
    expect(bought).toBeChecked();
    await user.click(bought);

    expect(screen.queryByText(/^Comprados/)).toBeNull();
    expect(screen.getByRole('heading', { name: 'Despensa' })).toBeVisible();
  });

  it('felicita cuando ya se compró todo', async () => {
    mockFetch(list());
    const user = userEvent.setup();
    render(<ShoppingList />);
    await user.click(await screen.findByRole('checkbox', { name: RICE }));
    expect(screen.queryByText('¡Listo! Ya compraste todo.')).toBeNull();

    await user.click(screen.getByRole('checkbox', { name: CHICKEN }));

    expect(screen.getByText('¡Listo! Ya compraste todo.')).toBeVisible();
    expect(screen.getByText('Comprados (2)')).toBeVisible();
  });

  it('muestra lo que ya estaba marcado de esa semana', async () => {
    useBoughtStore.setState({ bought: { [KEY]: ['ing-2'] } });
    mockFetch(list());
    render(<ShoppingList />);

    expect(await screen.findByText('Comprados (1)')).toBeVisible();
    expect(screen.getByText('1 de 2 comprados')).toBeVisible();
  });

  it('no aplica lo marcado en otra semana ni en otra cuenta', async () => {
    useBoughtStore.setState({
      bought: { 'user-1:2026-11-23': ['ing-2'], [`user-2:${WEEK}`]: ['ing-2'] },
    });
    mockFetch(list());
    render(<ShoppingList />);

    expect(await screen.findByText('0 de 2 comprados')).toBeVisible();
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

  it('sin sesión no muestra nada', () => {
    useAuthStore.setState({ token: null, user: null });
    mockFetch(jsonResponse({ message: 'No autorizado' }, 401));
    const { container } = render(<ShoppingList />);

    expect(container).toBeEmptyDOMElement();
  });
});
