import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { shoppingItems } from '@/test/fixtures';
import { jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { ShoppingList } from './ShoppingList';

describe('ShoppingList', () => {
  beforeEach(() => signIn('USER'));

  it('muestra "Cargando…" mientras pide la lista', () => {
    mockFetch(jsonResponse({ weekStartDate: '2026-11-30', items: [] }));
    render(<ShoppingList />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando…');
  });

  it('lista cada ingrediente con su texto listo para mostrar', async () => {
    mockFetch(
      jsonResponse({ weekStartDate: '2026-11-30', items: shoppingItems }),
    );
    render(<ShoppingList />);

    expect(await screen.findByText('500 g de arroz')).toBeVisible();
    expect(screen.getByText('1,06 kg de pechuga de pollo')).toBeVisible();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('avisa cuando la lista está vacía', async () => {
    mockFetch(jsonResponse({ weekStartDate: '2026-11-30', items: [] }));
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
    mockFetch(
      jsonResponse({ message: 'Error interno' }, 500),
      jsonResponse({ weekStartDate: '2026-11-30', items: shoppingItems }),
    );
    const user = userEvent.setup();
    render(<ShoppingList />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos conectar con el servidor',
    );
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('500 g de arroz')).toBeVisible();
  });
});
