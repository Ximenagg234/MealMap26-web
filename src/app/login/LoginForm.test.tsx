import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/stores/auth-store';
import { fakeToken, jsonResponse, mockFetch } from '@/test/helpers';
import { LoginForm } from './LoginForm';

const router = { replace: vi.fn() };
vi.mock('next/navigation', () => ({ useRouter: () => router }));

async function fillAndSubmit() {
  const user = userEvent.setup();
  render(<LoginForm />);
  await user.type(screen.getByLabelText('Correo'), 'ana@example.com');
  await user.type(screen.getByLabelText('Contraseña'), 'clave-segura');
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
  return user;
}

describe('LoginForm', () => {
  beforeEach(() => router.replace.mockClear());

  it('valida antes de llamar a la API', async () => {
    const fetchMock = mockFetch();
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('Escribe un correo válido')).toBeVisible();
    expect(screen.getByText('Escribe tu contraseña')).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('entra y navega al inicio', async () => {
    mockFetch(jsonResponse({ accessToken: fakeToken() }));

    await fillAndSubmit();

    await vi.waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith('/inicio'),
    );
  });

  it('muestra el error de la API', async () => {
    mockFetch(jsonResponse({ message: 'Credenciales inválidas' }, 401));

    await fillAndSubmit();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Credenciales inválidas',
    );
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('pide el código y lo envía cuando la cuenta tiene 2FA', async () => {
    const fetchMock = mockFetch(
      jsonResponse({ message: 'Se requiere el código 2FA' }, 401),
      jsonResponse({ accessToken: fakeToken() }),
    );
    const user = await fillAndSubmit();

    await user.type(
      await screen.findByLabelText('Código de verificación'),
      '123456',
    );
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await vi.waitFor(() => expect(router.replace).toHaveBeenCalled());
    expect(String(fetchMock.mock.calls[1][1]?.body)).toContain(
      '"totpCode":"123456"',
    );
  });

  it('usa un mensaje genérico ante un fallo inesperado', async () => {
    const original = useAuthStore.getState().login;
    useAuthStore.setState({ login: () => Promise.reject('fallo') });

    await fillAndSubmit();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos iniciar sesión.',
    );
    useAuthStore.setState({ login: original });
  });
});
