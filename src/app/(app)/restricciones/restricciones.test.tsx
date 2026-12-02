import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { usePreferencesStore } from '@/stores/preferences-store';
import PreferencesPage from './page';

const router = { replace: vi.fn() };
vi.mock('next/navigation', () => ({ useRouter: () => router }));

describe('pantalla de bienvenida de restricciones', () => {
  beforeEach(() => {
    signIn('USER');
    router.replace.mockClear();
  });

  it('guarda lo elegido y sigue al inicio', async () => {
    const fetchMock = mockFetch(
      jsonResponse({
        dietPreference: 'VEGAN',
        avoidedAllergens: ['NUTS'],
        preferencesCompleted: true,
      }),
    );
    const user = userEvent.setup();
    render(<PreferencesPage />);

    await user.click(screen.getByRole('radio', { name: /Vegana/ }));
    await user.click(screen.getByRole('checkbox', { name: /Frutos secos/ }));
    await user.click(
      screen.getByRole('button', { name: 'Guardar y continuar' }),
    );

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/inicio'));
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      dietPreference: 'VEGAN',
      avoidedAllergens: ['NUTS'],
    });
    expect(
      usePreferencesStore.getState().preferences.preferencesCompleted,
    ).toBe(true);
  });

  it('permite decir que no tiene ninguna restricción', async () => {
    const fetchMock = mockFetch(
      jsonResponse({
        dietPreference: 'OMNIVORE',
        avoidedAllergens: [],
        preferencesCompleted: true,
      }),
    );
    const user = userEvent.setup();
    render(<PreferencesPage />);

    await user.click(
      screen.getByRole('button', { name: 'No tengo ninguna restricción' }),
    );

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/inicio'));
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      dietPreference: 'OMNIVORE',
      avoidedAllergens: [],
    });
  });
});
