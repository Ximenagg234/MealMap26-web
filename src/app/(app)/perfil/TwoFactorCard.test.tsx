import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { useAuthStore } from '@/stores/auth-store';
import { TwoFactorCard } from './TwoFactorCard';

const setup = {
  secret: 'JBSWY3DPEHPK3PXP',
  qrCode: 'data:image/png;base64,iVBORw0KGgo=',
};
const ACTIVE = 'La verificación en dos pasos está activa.';

async function start() {
  const user = userEvent.setup();
  render(<TwoFactorCard />);
  await user.click(
    screen.getByRole('button', { name: 'Activar verificación' }),
  );
  return user;
}

async function typeCode(
  user: ReturnType<typeof userEvent.setup>,
  code: string,
) {
  await user.type(await screen.findByLabelText('Código de verificación'), code);
  await user.click(screen.getByRole('button', { name: 'Confirmar' }));
}

describe('TwoFactorCard', () => {
  beforeEach(() => signIn());

  it('muestra el QR y la clave, y confirma con el código', async () => {
    const fetchMock = mockFetch(
      jsonResponse(setup, 201),
      jsonResponse({ message: '2FA activado' }),
    );
    const user = await start();
    expect(await screen.findByRole('img', { name: /Código QR/ })).toBeVisible();
    expect(screen.getByText(setup.secret)).toBeVisible();

    await typeCode(user, '123456');

    expect(await screen.findByText(ACTIVE)).toBeVisible();
    expect(fetchMock.mock.calls[1]).toEqual([
      '/backend/auth/2fa/verify',
      expect.objectContaining({ body: '{"code":"123456"}' }),
    ]);
  });

  it('valida el formato del código antes de enviarlo', async () => {
    const fetchMock = mockFetch(jsonResponse(setup, 201));
    const user = await start();

    await typeCode(user, '12');

    expect(await screen.findByText('El código tiene 6 dígitos')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('muestra el error de un código incorrecto y permite reintentar', async () => {
    mockFetch(
      jsonResponse(setup, 201),
      jsonResponse({ message: 'Código inválido' }, 400),
    );
    const user = await start();

    await typeCode(user, '000000');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Código inválido',
    );
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeEnabled();
  });

  it('reconoce una cuenta que ya la tenía activa', async () => {
    mockFetch(jsonResponse({ message: 'El 2FA ya está activo' }, 409));

    await start();

    expect(await screen.findByText(ACTIVE)).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('muestra otros errores al activar', async () => {
    mockFetch(jsonResponse({ message: 'Usuario no encontrado' }, 404));

    await start();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Usuario no encontrado',
    );
  });

  it('usa un mensaje genérico ante un fallo inesperado', async () => {
    useAuthStore.setState({ token: 'x' });
    // Una respuesta exitosa pero ilegible no produce un ApiError
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.reject('sin formato'),
      }),
    );

    await start();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos completar la solicitud.',
    );
  });
});
