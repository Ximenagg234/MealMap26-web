import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EMPTY_PREFERENCES } from '@/lib/preferences';
import { PreferencesForm } from './PreferencesForm';

describe('PreferencesForm', () => {
  it('envía la dieta y los alérgenos elegidos', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(
      <PreferencesForm
        initial={EMPTY_PREFERENCES}
        submitLabel="Guardar"
        onSubmit={onSubmit}
      />,
    );

    await user.click(screen.getByRole('radio', { name: /Vegetariana/ }));
    await user.click(screen.getByRole('checkbox', { name: /Gluten/ }));
    await user.click(screen.getByRole('checkbox', { name: /Lactosa/ }));
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(onSubmit).toHaveBeenCalledWith({
      dietPreference: 'VEGETARIAN',
      avoidedAllergens: ['GLUTEN', 'LACTOSE'],
    });
  });

  it('parte de lo guardado y permite quitar un alérgeno', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(
      <PreferencesForm
        initial={{ dietPreference: 'VEGAN', avoidedAllergens: ['NUTS', 'SOY'] }}
        submitLabel="Guardar"
        onSubmit={onSubmit}
      />,
    );

    expect(screen.getByRole('radio', { name: /Vegana/ })).toBeChecked();
    await user.click(screen.getByRole('checkbox', { name: /Soya/ }));
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(onSubmit).toHaveBeenCalledWith({
      dietPreference: 'VEGAN',
      avoidedAllergens: ['NUTS'],
    });
  });

  it('el botón de omitir guarda sin ninguna restricción aunque haya algo marcado', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(
      <PreferencesForm
        initial={EMPTY_PREFERENCES}
        submitLabel="Guardar"
        skipLabel="No tengo ninguna restricción"
        onSubmit={onSubmit}
      />,
    );

    await user.click(screen.getByRole('checkbox', { name: /Maní/ }));
    await user.click(
      screen.getByRole('button', { name: 'No tengo ninguna restricción' }),
    );

    expect(onSubmit).toHaveBeenCalledWith({
      dietPreference: 'OMNIVORE',
      avoidedAllergens: [],
    });
  });

  it('sin skipLabel no ofrece omitir', () => {
    render(
      <PreferencesForm
        initial={EMPTY_PREFERENCES}
        submitLabel="Guardar"
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.queryByText('No tengo ninguna restricción')).toBeNull();
  });

  it('muestra el error de la API sin perder lo elegido', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('No se pudo guardar'));
    const user = userEvent.setup();
    render(
      <PreferencesForm
        initial={EMPTY_PREFERENCES}
        submitLabel="Guardar"
        onSubmit={onSubmit}
      />,
    );

    await user.click(screen.getByRole('checkbox', { name: /Huevo/ }));
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('No se pudo guardar')).toBeVisible();
    expect(screen.getByRole('checkbox', { name: /Huevo/ })).toBeChecked();
  });
});
