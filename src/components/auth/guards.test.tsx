import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockFetch, jsonResponse, signIn } from '@/test/helpers';
import * as authStore from '@/stores/auth-store';
import { useAuthStore } from '@/stores/auth-store';
import { GuestOnly } from './GuestOnly';
import { RequireSession } from './RequireSession';

const router = { replace: vi.fn() };
vi.mock('next/navigation', () => ({ useRouter: () => router }));

describe('RequireSession', () => {
  beforeEach(() => router.replace.mockClear());

  it('redirige al inicio de sesión si no hay sesión', () => {
    render(<RequireSession>privado</RequireSession>);

    expect(router.replace).toHaveBeenCalledWith('/login');
    expect(screen.queryByText('privado')).not.toBeInTheDocument();
  });

  it('espera a leer la sesión guardada antes de decidir', () => {
    const ready = vi.spyOn(authStore, 'useSessionReady').mockReturnValue(false);

    render(<RequireSession>privado</RequireSession>);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando');
    expect(router.replace).not.toHaveBeenCalled();
    ready.mockRestore();
  });

  it('muestra el contenido con sesión', () => {
    signIn();

    render(<RequireSession>privado</RequireSession>);

    expect(screen.getByText('privado')).toBeVisible();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('cierra la sesión cuando vence el token', async () => {
    vi.useFakeTimers();
    mockFetch(jsonResponse(null, 204));
    signIn('USER', 5000);
    render(<RequireSession>privado</RequireSession>);

    await act(() => vi.advanceTimersByTimeAsync(4999));
    expect(useAuthStore.getState().user).not.toBeNull();

    await act(() => vi.advanceTimersByTimeAsync(1));

    expect(useAuthStore.getState().user).toBeNull();
    expect(router.replace).toHaveBeenCalledWith('/login');
  });
});

describe('GuestOnly', () => {
  beforeEach(() => router.replace.mockClear());

  it('muestra el contenido a un visitante', () => {
    render(<GuestOnly>formulario</GuestOnly>);

    expect(screen.getByText('formulario')).toBeVisible();
  });

  it('saca de la pantalla a quien ya tiene sesión', () => {
    signIn();

    render(<GuestOnly>formulario</GuestOnly>);

    expect(router.replace).toHaveBeenCalledWith('/inicio');
    expect(screen.queryByText('formulario')).not.toBeInTheDocument();
  });
});
