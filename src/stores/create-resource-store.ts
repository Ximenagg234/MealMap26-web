import { create } from 'zustand';
import { authRequest } from './auth-store';

export type Status = 'idle' | 'loading' | 'ready' | 'error';

export type ResourceState<T, Input> = {
  items: T[];
  status: Status;
  error: string | null;
  query: string;
  load: (query?: string) => Promise<void>;
  create: (input: Input) => Promise<void>;
  update: (id: string, input: Partial<Input>) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

export function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'No pudimos completar la solicitud.';
}

// Un store por recurso de la API (categorías, ingredientes, recetas). Guarda la lista y
// su estado de carga; tras crear, editar o borrar vuelve a pedir la lista con el mismo filtro.
export function createResourceStore<T, Input>(path: string) {
  return create<ResourceState<T, Input>>()((set, get) => ({
    items: [],
    status: 'idle',
    error: null,
    query: '',

    async load(query = get().query) {
      set({ status: 'loading', error: null, query });
      try {
        const items = await authRequest<T[]>(`${path}${query}`);
        // Se descarta la respuesta si mientras tanto se pidió otro filtro
        if (get().query === query) set({ items, status: 'ready' });
      } catch (error) {
        set({ status: 'error', error: errorMessage(error) });
      }
    },

    async create(input) {
      await authRequest(path, { method: 'POST', body: input });
      await get().load();
    },

    async update(id, input) {
      await authRequest(`${path}/${id}`, { method: 'PATCH', body: input });
      await get().load();
    },

    async remove(id) {
      await authRequest(`${path}/${id}`, { method: 'DELETE' });
      await get().load();
    },
  }));
}
