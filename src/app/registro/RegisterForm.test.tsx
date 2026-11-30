import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/stores/auth-store';
import { fakeToken, jsonResponse, mockFetch } from '@/test/helpers';
import { RegisterForm } from './RegisterForm';

const router = { replace: vi.fn() };
vi.mock('next/navigation', () => ({ useRouter: () => router }));

async function fillAndSubmit(confirmation = 'clave-segura') {
  const user = userEvent.setup();
  render(<RegisterForm />);
  await user.type(screen.getByLabelText('Correo'), 'ana@example.com');
  await user.type(screen.getByLabelText('Contraseña'), 'clave-segura');
  await user.type(screen.getByLabelText('Repite la contraseña'), confirmation);
  await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
}

describe('RegisterForm', () => {
  beforeEach(() => router.replace.mockClear());

  it('exige que las contraseñas coincidan', async () => {
    const fetchMock = mockFetch();

    await fillAndSubmit('otra-clave');

    expect(
      await screen.findByText('Las contraseñas no coinciden'),
    ).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('crea la cuenta y navega al inicio', async () => {
    mockFetch(
      jsonResponse({}, 201),
      jsonResponse({ accessToken: fakeToken() }),
    );

    await fillAndSubmit();

    await vi.waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith('/inicio'),
    );
  });

  it('avisa si el correo ya existe', async () => {
    mockFetch(jsonResponse({ message: 'El email ya está registrado' }, 409));

    await fillAndSubmit();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El email ya está registrado',
    );
  });

  it('usa un mensaje genérico ante un fallo inesperado', async () => {
    const original = useAuthStore.getState().register;
    useAuthStore.setState({ register: () => Promise.reject('fallo') });

    await fillAndSubmit();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos crear tu cuenta.',
    );
    useAuthStore.setState({ register: original });
  });
});
