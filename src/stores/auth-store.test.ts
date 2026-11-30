import { act, renderHook } from '@testing-library/react';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { fakeToken, jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { authRequest, useAuthStore, useSessionReady } from './auth-store';

const credentials = { email: 'ana@example.com', password: 'clave-segura' };
const session = () => useAuthStore.getState();

describe('estado de sesión', () => {
  it('guarda el token y el usuario al iniciar sesión', async () => {
    const token = fakeToken({ role: 'ADMIN' });
    mockFetch(jsonResponse({ accessToken: token }));

    await session().login(credentials);

    expect(session().token).toBe(token);
    expect(session().user?.role).toBe('ADMIN');
  });

  it('no abre sesión si el token no se puede leer', async () => {
    mockFetch(jsonResponse({ accessToken: 'roto' }));

    await expect(session().login(credentials)).rejects.toThrow(
      'token inválido',
    );
    expect(session().user).toBeNull();
  });

  it('registra y luego inicia sesión', async () => {
    const fetchMock = mockFetch(
      jsonResponse({}, 201),
      jsonResponse({ accessToken: fakeToken() }),
    );

    await session().register(credentials);

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/backend/auth/register',
      '/backend/auth/login',
    ]);
    expect(session().user).not.toBeNull();
  });

  it('cierra la sesión local aunque la API falle', async () => {
    signIn();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));

    await session().logout();

    expect(session().token).toBeNull();
    expect(session().user).toBeNull();
  });

  it('no llama a la API al cerrar sin sesión', async () => {
    const fetchMock = mockFetch();

    await session().logout();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('indica cuándo la sesión guardada ya se leyó', () => {
    const { result } = renderHook(() => useSessionReady());

    expect(result.current).toBe(true);
  });

  it('se actualiza cuando termina de leer la sesión', async () => {
    const hydrated = vi
      .spyOn(useAuthStore.persist, 'hasHydrated')
      .mockReturnValue(false);
    const { result } = renderHook(() => useSessionReady());
    expect(result.current).toBe(false);

    hydrated.mockRestore();
    await act(async () => {
      await useAuthStore.persist.rehydrate();
    });

    expect(result.current).toBe(true);
  });

  it('en el servidor la sesión nunca está lista', () => {
    function Probe() {
      return createElement('p', null, String(useSessionReady()));
    }

    expect(renderToString(createElement(Probe))).toContain('false');
  });
});

describe('authRequest', () => {
  it('envía el token de la sesión', async () => {
    signIn();
    const fetchMock = mockFetch(jsonResponse([]));

    await authRequest('/fridge');

    expect(fetchMock.mock.calls[0][1]?.headers).toEqual({
      Authorization: `Bearer ${session().token}`,
    });
  });

  it('sin sesión no envía el encabezado', async () => {
    const fetchMock = mockFetch(jsonResponse([]));

    await authRequest('/recipes');

    expect(fetchMock.mock.calls[0][1]?.headers).toEqual({});
  });

  it('cierra la sesión si la API responde 401', async () => {
    signIn();
    mockFetch(jsonResponse({ message: 'Sesión cerrada' }, 401));

    await expect(authRequest('/fridge')).rejects.toThrow('Sesión cerrada');
    expect(session().user).toBeNull();
  });

  it('conserva la sesión ante otros errores', async () => {
    signIn();
    mockFetch(jsonResponse({ message: 'Prohibido' }, 403));

    await expect(authRequest('/users')).rejects.toThrow('Prohibido');
    expect(session().user).not.toBeNull();
  });
});
