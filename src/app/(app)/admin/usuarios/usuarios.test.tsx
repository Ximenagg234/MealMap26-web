import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { makeUser, users } from '@/test/fixtures';
import { jsonResponse, routeFetch, signIn } from '@/test/helpers';
import UsersAdminPage from './page';

const PROMOTE_ANA = 'Hacer administrador: persona2@example.com';

describe('página de administración de usuarios', () => {
  beforeEach(() => signIn('ADMIN'));

  it('lista las cuentas y avisa cuándo aplica el cambio de rol', async () => {
    routeFetch({ 'GET /users': jsonResponse(users) });
    render(<UsersAdminPage />);

    expect(await screen.findByText('persona2@example.com')).toBeVisible();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(
      screen.getByText(
        'El cambio de rol se aplica cuando la persona vuelve a iniciar sesión.',
      ),
    ).toBeVisible();
  });

  it('busca por correo sin distinguir mayúsculas', async () => {
    routeFetch({ 'GET /users': jsonResponse(users) });
    const user = userEvent.setup();
    render(<UsersAdminPage />);
    await screen.findByText('persona2@example.com');

    await user.type(screen.getByLabelText('Buscar usuario'), 'PERSONA3');

    expect(screen.getByText('persona3@example.com')).toBeVisible();
    expect(screen.queryByText('persona2@example.com')).toBeNull();
  });

  it('cuenta las cuentas mostradas frente al total', async () => {
    routeFetch({ 'GET /users': jsonResponse(users) });
    const user = userEvent.setup();
    render(<UsersAdminPage />);

    expect(await screen.findByText('Mostrando 3 de 3 cuentas')).toBeVisible();

    await user.type(screen.getByLabelText('Buscar usuario'), 'persona3');

    expect(screen.getByText('Mostrando 1 de 3 cuentas')).toBeVisible();
  });

  it('marca la propia cuenta con "Tú"', async () => {
    routeFetch({ 'GET /users': jsonResponse(users) });
    render(<UsersAdminPage />);

    expect(await screen.findByText('Tú')).toBeVisible();
  });

  it('avisa cuando la búsqueda no encuentra a nadie', async () => {
    routeFetch({ 'GET /users': jsonResponse(users) });
    const user = userEvent.setup();
    render(<UsersAdminPage />);
    await screen.findByText('persona2@example.com');

    await user.type(screen.getByLabelText('Buscar usuario'), 'nadie');

    expect(screen.getByText('No hay usuarios')).toBeVisible();
    expect(screen.getByText('Ninguno coincide con la búsqueda.')).toBeVisible();
  });

  it('avisa cuando todavía no hay cuentas', async () => {
    routeFetch({ 'GET /users': jsonResponse([]) });
    render(<UsersAdminPage />);

    expect(await screen.findByText('No hay usuarios')).toBeVisible();
    expect(screen.getByText('Aún no se registra nadie.')).toBeVisible();
  });

  it('pagina la lista de a seis', async () => {
    routeFetch({
      'GET /users': jsonResponse(
        Array.from({ length: 8 }, (_, index) => makeUser(index + 1)),
      ),
    });
    const user = userEvent.setup();
    render(<UsersAdminPage />);
    await screen.findByText('persona6@example.com');
    expect(screen.queryByText('persona7@example.com')).toBeNull();
    expect(screen.getByText('Página 1 de 2')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Página siguiente' }));

    expect(screen.getByText('persona7@example.com')).toBeVisible();
    expect(screen.queryByText('persona1@example.com')).toBeNull();
  });

  it('no deja cambiar el rol de la propia cuenta', async () => {
    routeFetch({ 'GET /users': jsonResponse(users) });
    render(<UsersAdminPage />);

    expect(
      await screen.findByRole('button', {
        name: 'Quitar administrador: persona1@example.com',
      }),
    ).toBeDisabled();
  });

  describe('cambio de rol', () => {
    const routes = () =>
      routeFetch({
        'GET /users': jsonResponse(users),
        'PATCH /users/user-2/role': jsonResponse(
          makeUser(2, { role: 'ADMIN' }),
        ),
      });

    it('pide confirmación y se puede cancelar sin llamar a la API', async () => {
      const fetchMock = routes();
      const user = userEvent.setup();
      render(<UsersAdminPage />);
      await user.click(
        await screen.findByRole('button', { name: PROMOTE_ANA }),
      );

      expect(screen.getByRole('alertdialog')).toHaveTextContent(
        '¿Cambiar el rol de persona2@example.com?',
      );
      expect(screen.getByRole('alertdialog')).toHaveTextContent(
        'Pasará de Usuario a Administrador.',
      );
      await user.click(screen.getByRole('button', { name: 'Cancelar' }));

      expect(screen.queryByRole('alertdialog')).toBeNull();
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('cambia el rol al confirmar y avisa que se verá al volver a entrar', async () => {
      const fetchMock = routes();
      const user = userEvent.setup();
      render(<UsersAdminPage />);
      await user.click(
        await screen.findByRole('button', { name: PROMOTE_ANA }),
      );

      await user.click(screen.getByRole('button', { name: 'Cambiar rol' }));

      expect(await screen.findByRole('status')).toHaveTextContent(
        'persona2@example.com ahora es administrador. Verá el cambio cuando vuelva a iniciar sesión.',
      );
      expect(
        screen.getByRole('button', {
          name: 'Quitar administrador: persona2@example.com',
        }),
      ).toBeEnabled();
      expect(screen.queryByRole('alertdialog')).toBeNull();
      expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({
        role: 'ADMIN',
      });
    });

    it('le quita el rol de administrador a otra cuenta', async () => {
      routeFetch({
        'GET /users': jsonResponse([users[0], makeUser(2, { role: 'ADMIN' })]),
        'PATCH /users/user-2/role': jsonResponse(makeUser(2)),
      });
      const user = userEvent.setup();
      render(<UsersAdminPage />);
      await user.click(
        await screen.findByRole('button', {
          name: 'Quitar administrador: persona2@example.com',
        }),
      );

      await user.click(screen.getByRole('button', { name: 'Cambiar rol' }));

      expect(await screen.findByRole('status')).toHaveTextContent(
        'persona2@example.com ahora es usuario.',
      );
    });

    it('muestra el error de la API y cierra el cuadro', async () => {
      routeFetch({
        'GET /users': jsonResponse(users),
        'PATCH /users/user-2/role': jsonResponse(
          { message: 'Usuario no encontrado' },
          404,
        ),
      });
      const user = userEvent.setup();
      render(<UsersAdminPage />);
      await user.click(
        await screen.findByRole('button', { name: PROMOTE_ANA }),
      );

      await user.click(screen.getByRole('button', { name: 'Cambiar rol' }));

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Usuario no encontrado',
      );
      expect(screen.queryByRole('alertdialog')).toBeNull();
      expect(screen.getByRole('button', { name: PROMOTE_ANA })).toBeEnabled();
    });

    it('quita el mensaje anterior al empezar otro cambio', async () => {
      routes();
      const user = userEvent.setup();
      render(<UsersAdminPage />);
      await user.click(
        await screen.findByRole('button', { name: PROMOTE_ANA }),
      );
      await user.click(screen.getByRole('button', { name: 'Cambiar rol' }));
      await screen.findByRole('status');

      await user.click(
        screen.getByRole('button', {
          name: 'Hacer administrador: persona3@example.com',
        }),
      );

      expect(screen.queryByRole('status')).toBeNull();
    });
  });

  it('muestra el error al cargar y permite reintentar', async () => {
    let attempts = 0;
    routeFetch({
      'GET /users': () =>
        attempts++ === 0
          ? jsonResponse({ message: 'Error' }, 500)
          : jsonResponse(users),
    });
    const user = userEvent.setup();
    render(<UsersAdminPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos conectar con el servidor',
    );
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('persona2@example.com')).toBeVisible();
  });
});
