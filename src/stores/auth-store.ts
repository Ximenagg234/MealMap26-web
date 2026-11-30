import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ApiError, apiRequest, type RequestOptions } from '@/lib/api';
import { readToken, type SessionUser } from '@/lib/jwt';

type Credentials = { email: string; password: string; totpCode?: string };

type AuthState = {
  token: string | null;
  user: SessionUser | null;
  login: (credentials: Credentials) => Promise<void>;
  register: (credentials: Credentials) => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,

      async login(credentials) {
        const { accessToken } = await apiRequest<{ accessToken: string }>(
          '/auth/login',
          { method: 'POST', body: credentials },
        );
        const user = readToken(accessToken);
        if (!user) throw new Error('El servidor devolvió un token inválido.');
        set({ token: accessToken, user });
      },

      // La API no entrega token al registrar, así que se inicia sesión a continuación
      async register(credentials) {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: credentials,
        });
        await get().login(credentials);
      },

      async logout() {
        const { token } = get();
        // La sesión local se cierra aunque la API no responda
        set({ token: null, user: null });
        if (token) {
          await apiRequest('/auth/logout', { method: 'POST', token }).catch(
            () => undefined,
          );
        }
      },
    }),
    { name: 'mealmap-session' },
  ),
);

// Petición con el token de la sesión. Es la que deben usar las pantallas protegidas:
// si la API rechaza el token, la sesión se cierra y la guarda redirige al inicio de sesión.
export async function authRequest<T>(
  path: string,
  options: Omit<RequestOptions, 'token'> = {},
): Promise<T> {
  const { token } = useAuthStore.getState();
  try {
    return await apiRequest<T>(path, { ...options, token: token ?? undefined });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      useAuthStore.setState({ token: null, user: null });
    }
    throw error;
  }
}

// En el servidor no hay localStorage: esto indica cuándo la sesión guardada ya se leyó
export function useSessionReady(): boolean {
  return useSyncExternalStore(
    (onChange) => useAuthStore.persist.onFinishHydration(onChange),
    () => useAuthStore.persist.hasHydrated(),
    () => false,
  );
}
