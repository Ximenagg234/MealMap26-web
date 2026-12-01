import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeUser } from '@/test/fixtures';
import { UserRow } from './UserRow';

const renderRow = (
  user = makeUser(2),
  { isSelf = false, onChangeRole = vi.fn() } = {},
) =>
  render(
    <ul>
      <UserRow user={user} isSelf={isSelf} onChangeRole={onChangeRole} />
    </ul>,
  );

describe('UserRow', () => {
  it('muestra el correo, el rol, el 2FA y la fecha de registro', () => {
    renderRow(makeUser(2, { twoFAEnabled: true }));

    expect(screen.getByText('persona2@example.com')).toBeVisible();
    expect(
      screen.getByText(
        'Usuario · Verificación en dos pasos activa · Registro: 1 de octubre de 2026',
      ),
    ).toBeVisible();
  });

  it('avisa cuando no tiene verificación en dos pasos', () => {
    renderRow(makeUser(2, { twoFAEnabled: false, role: 'ADMIN' }));

    expect(
      screen.getByText(
        'Administrador · Sin verificación en dos pasos · Registro: 1 de octubre de 2026',
      ),
    ).toBeVisible();
  });

  it('a un usuario le ofrece hacerlo administrador', async () => {
    const onChangeRole = vi.fn();
    const user = makeUser(2);
    renderRow(user, { onChangeRole });

    await userEvent.click(
      screen.getByRole('button', {
        name: 'Hacer administrador: persona2@example.com',
      }),
    );

    expect(onChangeRole).toHaveBeenCalledWith(user);
  });

  it('a un administrador le ofrece quitarle el rol', () => {
    renderRow(makeUser(2, { role: 'ADMIN' }));

    expect(
      screen.getByRole('button', {
        name: 'Quitar administrador: persona2@example.com',
      }),
    ).toBeEnabled();
  });

  it('no deja cambiar el rol de la propia cuenta y explica por qué', () => {
    renderRow(makeUser(1, { role: 'ADMIN' }), { isSelf: true });

    expect(
      screen.getByRole('button', {
        name: 'Quitar administrador: persona1@example.com',
      }),
    ).toBeDisabled();
    expect(
      screen.getByText('Esta es tu cuenta: no puedes cambiar tu propio rol.'),
    ).toBeVisible();
  });
});
