import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiRequest } from '@/lib/api';
import { readToken, type SessionUser } from '@/lib/jwt';

type Credentials = { email: string; password: string; totpCode?: string };

type AuthState = {
  token: string | null;
  user: SessionUser | null;
  login: (credentials: Credentials) => Promise<void>;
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

// En el servidor no hay localStorage: esto indica cuándo la sesión guardada ya se leyó
export function useSessionReady(): boolean {
  return useSyncExternalStore(
    (onChange) => useAuthStore.persist.onFinishHydration(onChange),
    () => useAuthStore.persist.hasHydrated(),
    () => false,
  );
}
