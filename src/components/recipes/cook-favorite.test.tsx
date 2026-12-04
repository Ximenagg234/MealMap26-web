import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/stores/auth-store';
import { useFavoritesStore } from '@/stores/favorites-store';
import { jsonResponse, routeFetch, signIn } from '@/test/helpers';
import { CookMode } from './CookMode';
import { FavoriteButton } from './FavoriteButton';

describe('corazón de favorita', () => {
  const heart = () => screen.getByRole('button', { name: 'Favorita: Arepa' });

  it('marca y desmarca una receta', async () => {
    signIn('USER');
    routeFetch({
      'GET /favorites': jsonResponse([]),
      'PUT /favorites/r1': jsonResponse(null, 204),
      'DELETE /favorites/r1': jsonResponse(null, 204),
    });
    render(<FavoriteButton id="r1" name="Arepa" />);

    await userEvent.click(heart());
    expect(heart()).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(heart());
    expect(heart()).toHaveAttribute('aria-pressed', 'false');
  });

  it('vuelve atrás si el servidor no acepta el cambio', async () => {
    signIn('USER');
    routeFetch({
      'GET /favorites': jsonResponse([]),
      'PUT /favorites/r1': jsonResponse({ message: 'No existe' }, 404),
    });
    render(<FavoriteButton id="r1" name="Arepa" />);

    await userEvent.click(heart());
    await waitFor(() =>
      expect(useFavoritesStore.getState().error).toBe('No existe'),
    );
    expect(heart()).toHaveAttribute('aria-pressed', 'false');
  });

  it('reintenta la carga y olvida las marcas al cambiar de sesión', async () => {
    signIn('USER');
    routeFetch({});
    await useFavoritesStore.getState().load();
    expect(useFavoritesStore.getState().loaded).toBe(false);

    useFavoritesStore.setState({ ids: ['r1'] });
    act(() => useAuthStore.setState({ token: null, user: null }));
    expect(useFavoritesStore.getState().ids).toEqual([]);
  });
});

describe('modo cocina', () => {
  const setup = (onClose = vi.fn()) => {
    render(
      <CookMode
        title="Arepa"
        steps={['Amasar', 'Asar 1 minuto']}
        ingredients={<p>Harina</p>}
        onClose={onClose}
      />,
    );
    return onClose;
  };

  it('avanza paso a paso, muestra ingredientes y termina', async () => {
    const release = vi.fn();
    vi.stubGlobal('navigator', {
      ...navigator,
      wakeLock: { request: () => Promise.resolve({ release }) },
    });
    const user = userEvent.setup();
    const onClose = setup();

    await user.click(screen.getByRole('button', { name: 'Ingredientes' }));
    expect(screen.getByText('Harina')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(screen.getByText('Paso 2 de 2')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Atrás' }));
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await user.click(screen.getByRole('button', { name: 'Terminar' }));
    await user.click(
      screen.getByRole('button', { name: 'Salir del modo cocina' }),
    );
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('sigue funcionando si la pantalla no se puede mantener encendida', () => {
    vi.stubGlobal('navigator', {
      ...navigator,
      wakeLock: { request: () => Promise.reject(new Error('sin permiso')) },
    });
    setup();
    expect(screen.getByText('Amasar')).toBeVisible();
  });

  it('cuenta el tiempo del paso hasta avisar', async () => {
    vi.useFakeTimers();
    setup();
    const next = screen.getByRole('button', { name: 'Siguiente' });
    act(() => next.click());
    act(() =>
      screen.getByRole('button', { name: /Temporizador 1:00/ }).click(),
    );
    for (let second = 0; second < 60; second++) {
      act(() => void vi.advanceTimersByTime(1000));
    }
    const done = screen.getByRole('button', { name: '¡Tiempo!' });
    act(() => done.click());
    expect(screen.getByRole('button', { name: /Temporizador/ })).toBeVisible();
  });
});
