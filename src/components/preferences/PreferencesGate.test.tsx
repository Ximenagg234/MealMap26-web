import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_PREFERENCES } from '@/lib/preferences';
import { jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { usePreferencesStore } from '@/stores/preferences-store';
import { PreferencesGate } from './PreferencesGate';

const router = { replace: vi.fn() };
let pathname = '/inicio';
vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => pathname,
}));

const answered = { ...EMPTY_PREFERENCES, preferencesCompleted: true };

describe('PreferencesGate', () => {
  beforeEach(() => {
    router.replace.mockClear();
    pathname = '/inicio';
    usePreferencesStore.setState({
      preferences: EMPTY_PREFERENCES,
      status: 'idle',
      error: null,
    });
  });

  it('lleva a la bienvenida a quien aún no ha respondido', async () => {
    signIn('USER');
    mockFetch(jsonResponse(EMPTY_PREFERENCES));

    render(<PreferencesGate>contenido</PreferencesGate>);

    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith('/restricciones'),
    );
    expect(screen.getByText('contenido')).toBeVisible();
  });

  it('no molesta a quien ya respondió', async () => {
    signIn('USER');
    const fetchMock = mockFetch(jsonResponse(answered));

    render(<PreferencesGate>contenido</PreferencesGate>);

    await waitFor(() =>
      expect(usePreferencesStore.getState().status).toBe('ready'),
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('no redirige si ya está en la pantalla de bienvenida', async () => {
    signIn('USER');
    pathname = '/restricciones';
    mockFetch(jsonResponse(EMPTY_PREFERENCES));

    render(<PreferencesGate>contenido</PreferencesGate>);

    await waitFor(() =>
      expect(usePreferencesStore.getState().status).toBe('ready'),
    );
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('el administrador no responde nada: ni se consulta ni se redirige', () => {
    signIn('ADMIN');
    const fetchMock = mockFetch();

    render(<PreferencesGate>contenido</PreferencesGate>);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('si no se pueden leer no bloquea la aplicación', async () => {
    signIn('USER');
    mockFetch(jsonResponse({ message: 'Falló' }, 500));

    render(<PreferencesGate>contenido</PreferencesGate>);

    await waitFor(() =>
      expect(usePreferencesStore.getState().status).toBe('error'),
    );
    expect(router.replace).not.toHaveBeenCalled();
    expect(screen.getByText('contenido')).toBeVisible();
  });
});
