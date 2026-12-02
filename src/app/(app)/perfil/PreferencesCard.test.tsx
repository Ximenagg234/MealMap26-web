import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { jsonResponse, mockFetch, routeFetch, signIn } from '@/test/helpers';
import { PreferencesCard } from './PreferencesCard';

const saved = {
  dietPreference: 'VEGETARIAN' as const,
  avoidedAllergens: ['GLUTEN' as const],
  preferencesCompleted: true,
};

describe('PreferencesCard', () => {
  beforeEach(() => signIn('USER'));

  it('muestra las restricciones guardadas', async () => {
    mockFetch(jsonResponse(saved));
    render(<PreferencesCard />);

    expect(
      await screen.findByRole('radio', { name: /Vegetariana/ }),
    ).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Gluten/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Lactosa/ })).not.toBeChecked();
  });

  it('guarda los cambios y lo confirma con un aviso', async () => {
    const fetchMock = routeFetch({
      'GET /users/me/preferences': jsonResponse(saved),
      'PATCH /users/me/preferences': jsonResponse({
        ...saved,
        avoidedAllergens: ['GLUTEN', 'LACTOSE'],
      }),
    });
    const user = userEvent.setup();
    render(<PreferencesCard />);

    await user.click(await screen.findByRole('checkbox', { name: /Lactosa/ }));
    await user.click(
      screen.getByRole('button', { name: 'Guardar restricciones' }),
    );

    expect(
      await screen.findByText('Guardamos tus restricciones.'),
    ).toBeVisible();
    const patch = fetchMock.mock.calls.find(
      ([, init]) => init?.method === 'PATCH',
    );
    expect(JSON.parse(String(patch?.[1]?.body))).toEqual({
      dietPreference: 'VEGETARIAN',
      avoidedAllergens: ['GLUTEN', 'LACTOSE'],
    });
  });

  it('ofrece reintentar si no se pudieron leer', async () => {
    mockFetch(jsonResponse({ message: 'Falló' }, 500), jsonResponse(saved));
    const user = userEvent.setup();
    render(<PreferencesCard />);

    await user.click(await screen.findByRole('button', { name: /Reintentar/ }));

    expect(
      await screen.findByRole('radio', { name: /Vegetariana/ }),
    ).toBeChecked();
  });
});
