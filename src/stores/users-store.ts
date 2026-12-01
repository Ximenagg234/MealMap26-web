import { create } from 'zustand';
import type { Role } from '@/lib/jwt';
import type { UserAccount } from '@/lib/users';
import { authRequest } from './auth-store';
import { errorMessage, type Status } from './create-resource-store';

type UsersState = {
  items: UserAccount[];
  status: Status;
  error: string | null;
  load: () => Promise<void>;
  changeRole: (id: string, role: Role) => Promise<void>;
};

// Las cuentas registradas, para que el administrador asigne roles
export const useUsersStore = create<UsersState>()((set) => ({
  items: [],
  status: 'idle',
  error: null,

  async load() {
    // Se vacía la lista para no mostrar las cuentas de otra sesión mientras llegan las nuevas
    set({ items: [], status: 'loading', error: null });
    try {
      const items = await authRequest<UserAccount[]>('/users');
      set({ items, status: 'ready' });
    } catch (error) {
      set({ status: 'error', error: errorMessage(error) });
    }
  },

  // Reemplaza solo esa cuenta con la que devuelve la API; el error se lanza para la pantalla
  async changeRole(id, role) {
    const updated = await authRequest<UserAccount>(`/users/${id}/role`, {
      method: 'PATCH',
      body: { role },
    });
    set((state) => ({
      items: state.items.map((item) => (item.id === id ? updated : item)),
    }));
  },
}));
