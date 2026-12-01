import { beforeEach, describe, expect, it } from 'vitest';
import { makeUser, users } from '@/test/fixtures';
import { jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { useUsersStore } from './users-store';

describe('store de usuarios', () => {
  beforeEach(() => signIn('ADMIN'));

  it('empieza sin usuarios y sin cargar', () => {
    expect(useUsersStore.getState()).toMatchObject({
      items: [],
      status: 'idle',
      error: null,
    });
  });

  it('carga las cuentas', async () => {
    const fetchMock = mockFetch(jsonResponse(users));

    await useUsersStore.getState().load();

    expect(fetchMock.mock.calls[0][0]).toBe('/backend/users');
    expect(useUsersStore.getState()).toMatchObject({
      items: users,
      status: 'ready',
    });
  });

  it('guarda el error de la API al cargar', async () => {
    mockFetch(jsonResponse({ message: 'Solo para administradores' }, 403));

    await useUsersStore.getState().load();

    expect(useUsersStore.getState()).toMatchObject({
      items: [],
      status: 'error',
      error: 'Solo para administradores',
    });
  });

  it('olvida la lista anterior al volver a cargar', async () => {
    useUsersStore.setState({ items: users, status: 'ready' });
    mockFetch(jsonResponse({ message: 'Error' }, 403));

    await useUsersStore.getState().load();

    expect(useUsersStore.getState().items).toEqual([]);
  });

  it('cambia el rol y reemplaza solo esa cuenta en la lista', async () => {
    useUsersStore.setState({ items: users, status: 'ready' });
    const promoted = makeUser(2, { role: 'ADMIN' });
    const fetchMock = mockFetch(jsonResponse(promoted));

    await useUsersStore.getState().changeRole('user-2', 'ADMIN');

    expect(fetchMock.mock.calls[0]).toEqual([
      '/backend/users/user-2/role',
      expect.objectContaining({ method: 'PATCH' }),
    ]);
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      role: 'ADMIN',
    });
    expect(useUsersStore.getState().items).toEqual([
      users[0],
      promoted,
      users[2],
    ]);
  });

  it('lanza el error de la API al cambiar el rol y no toca la lista', async () => {
    useUsersStore.setState({ items: users, status: 'ready' });
    mockFetch(
      jsonResponse({ message: 'No puedes cambiar tu propio rol' }, 400),
    );

    await expect(
      useUsersStore.getState().changeRole('user-1', 'USER'),
    ).rejects.toThrow('No puedes cambiar tu propio rol');

    expect(useUsersStore.getState().items).toEqual(users);
  });
});
