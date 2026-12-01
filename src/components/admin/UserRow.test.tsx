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
  it('muestra el correo y su inicial', () => {
    renderRow();

    expect(screen.getByText('persona2@example.com')).toBeVisible();
    expect(screen.getByText('p')).toBeVisible();
  });

  it('muestra el rol de un administrador', () => {
    renderRow(makeUser(2, { role: 'ADMIN' }));

    expect(screen.getByText('Administrador')).toBeVisible();
    expect(screen.queryByText('Usuario')).toBeNull();
  });

  it('muestra el rol de un usuario', () => {
    renderRow();

    expect(screen.getByText('Usuario')).toBeVisible();
    expect(screen.queryByText('Administrador')).toBeNull();
  });

  it('muestra si tiene la verificación en dos pasos', () => {
    renderRow(makeUser(2, { twoFAEnabled: true }));

    expect(screen.getByText('2FA activo')).toBeVisible();
    expect(screen.queryByText('Sin 2FA')).toBeNull();
  });

  it('avisa cuando no la tiene', () => {
    renderRow(makeUser(2, { twoFAEnabled: false }));

    expect(screen.getByText('Sin 2FA')).toBeVisible();
  });

  it('muestra la fecha de registro', () => {
    renderRow();

    expect(screen.getByText('Registro: 1 de octubre de 2026')).toBeVisible();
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

  it('no marca como propia una cuenta ajena', () => {
    renderRow();

    expect(screen.queryByText('Tú')).toBeNull();
  });

  it('en la propia cuenta muestra "Tú" y no deja cambiar el rol', () => {
    renderRow(makeUser(1, { role: 'ADMIN' }), { isSelf: true });

    expect(screen.getByText('Tú')).toBeVisible();
    expect(
      screen.getByRole('button', {
        name: 'Quitar administrador: persona1@example.com',
      }),
    ).toBeDisabled();
  });

  it('explica a los lectores de pantalla por qué está deshabilitado', () => {
    renderRow(makeUser(1, { role: 'ADMIN' }), { isSelf: true });

    expect(
      screen.getByRole('button', {
        name: 'Quitar administrador: persona1@example.com',
      }),
    ).toHaveAccessibleDescription(
      'Esta es tu cuenta: no puedes cambiar tu propio rol.',
    );
  });
});
