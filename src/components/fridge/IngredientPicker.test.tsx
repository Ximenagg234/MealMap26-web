import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Ingredient } from '@/lib/catalog';
import { chicken, rice } from '@/test/fixtures';
import { IngredientPicker } from './IngredientPicker';

const broccoli: Ingredient = {
  ...chicken,
  id: 'ing-3',
  name: 'Brócoli',
  type: 'FRESH',
};
const milk: Ingredient = {
  ...chicken,
  id: 'ing-4',
  name: 'Leche',
  type: 'DAIRY',
};
const all = [chicken, rice, broccoli, milk];
const AGREGAR_BROCOLI = 'Agregar Brócoli a la nevera';
const QUITAR_BROCOLI = 'Quitar Brócoli de la nevera';

function setup(selected: string[] = [], disabled = false) {
  const onToggle = vi.fn();
  render(
    <IngredientPicker
      ingredients={all}
      selectedIds={new Set(selected)}
      disabled={disabled}
      onToggle={onToggle}
    />,
  );
  return onToggle;
}

describe('IngredientPicker', () => {
  it('muestra un botón por alimento: agregar o quitar según esté en la nevera', () => {
    setup([rice.id]);

    expect(
      screen.getByRole('button', { name: `Quitar ${rice.name} de la nevera` }),
    ).toBeVisible();
    expect(
      screen.getByRole('button', {
        name: `Agregar ${chicken.name} a la nevera`,
      }),
    ).toBeVisible();
  });

  it('pagina los alimentos y vuelve al inicio al buscar', async () => {
    const many = Array.from({ length: 15 }, (_, index) => ({
      ...chicken,
      id: `many-${index}`,
      name: `Alimento ${index + 1}`,
    }));
    render(
      <IngredientPicker
        ingredients={many}
        selectedIds={new Set()}
        disabled={false}
        onToggle={vi.fn()}
      />,
    );
    const user = userEvent.setup();

    expect(screen.getAllByRole('listitem')).toHaveLength(12);
    await user.click(screen.getByRole('button', { name: 'Página siguiente' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    await user.type(screen.getByLabelText('Buscar alimento'), 'alimento');
    expect(screen.getByText('Página 1 de 2')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Página siguiente' }));
    await user.click(screen.getByRole('button', { name: 'Todos' }));
    expect(screen.getByText('Página 1 de 2')).toBeVisible();
  });

  it('avisa qué alimento se tocó', async () => {
    const onToggle = setup();

    await userEvent.click(
      screen.getByRole('button', { name: AGREGAR_BROCOLI }),
    );

    expect(onToggle).toHaveBeenCalledWith(broccoli);
  });

  it('bloquea los botones mientras se guarda', () => {
    setup([], true);

    expect(
      screen.getByRole('button', { name: AGREGAR_BROCOLI }),
    ).toBeDisabled();
  });

  it('busca sin importar tildes ni mayúsculas', async () => {
    setup();

    await userEvent.type(screen.getByRole('searchbox'), 'BROCOLI');

    expect(screen.getByRole('button', { name: AGREGAR_BROCOLI })).toBeVisible();
    expect(
      screen.queryByRole('button', {
        name: `Agregar ${chicken.name} a la nevera`,
      }),
    ).not.toBeInTheDocument();
  });

  it('avisa si nada coincide', async () => {
    setup();

    await userEvent.type(screen.getByRole('searchbox'), 'zzz');

    expect(
      screen.getByText('No encontramos alimentos con ese filtro.'),
    ).toBeVisible();
  });

  it('filtra por tipo de alimento', async () => {
    setup();

    await userEvent.click(screen.getByRole('button', { name: 'Proteínas' }));
    expect(
      screen.getByRole('button', {
        name: `Agregar ${chicken.name} a la nevera`,
      }),
    ).toBeVisible();
    expect(screen.queryByRole('button', { name: AGREGAR_BROCOLI })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Frescos' }));
    expect(screen.getByRole('button', { name: AGREGAR_BROCOLI })).toBeVisible();

    await userEvent.click(
      screen.getByRole('button', { name: 'Lácteos y huevos' }),
    );
    expect(
      screen.getByRole('button', { name: 'Agregar Leche a la nevera' }),
    ).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Despensa' }));
    expect(
      screen.getByRole('button', { name: `Agregar ${rice.name} a la nevera` }),
    ).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Todos' }));
    for (const { name } of all) {
      expect(
        screen.getByRole('button', { name: `Agregar ${name} a la nevera` }),
      ).toBeVisible();
    }
  });

  it('filtra por el tipo de la API aunque el nombre diga otra cosa', async () => {
    const repollo: Ingredient = {
      ...chicken,
      id: 'ing-5',
      name: 'Repollo',
      type: 'FRESH',
    };
    render(
      <IngredientPicker
        ingredients={[chicken, repollo]}
        selectedIds={new Set()}
        disabled={false}
        onToggle={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Proteínas' }));

    expect(
      screen.getByRole('button', {
        name: `Agregar ${chicken.name} a la nevera`,
      }),
    ).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Repollo' })).toBeNull();
  });

  it('el filtro "Mi nevera" solo deja lo seleccionado', async () => {
    setup([milk.id]);

    await userEvent.click(screen.getByRole('button', { name: 'Mi nevera' }));

    expect(
      screen.getByRole('button', { name: 'Quitar Leche de la nevera' }),
    ).toBeVisible();
    expect(
      screen.queryByRole('button', {
        name: `Agregar ${chicken.name} a la nevera`,
      }),
    ).toBeNull();
  });

  describe('al agregar', () => {
    afterEach(() => vi.useRealTimers());

    // Un contenedor con estado, como la página: la nevera confirma el ingrediente después de tocarlo
    function renderPicker(selected: string[]) {
      const view = render(
        <IngredientPicker
          ingredients={all}
          selectedIds={new Set(selected)}
          disabled={false}
          onToggle={vi.fn()}
        />,
      );
      const confirm = (ids: string[]) =>
        view.rerender(
          <IngredientPicker
            ingredients={all}
            selectedIds={new Set(ids)}
            disabled={false}
            onToggle={vi.fn()}
          />,
        );
      return confirm;
    }

    it('confirma con "agregado" un momento y luego deja quitar', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      const confirm = renderPicker([]);

      await userEvent.click(
        screen.getByRole('button', { name: AGREGAR_BROCOLI }),
      );
      act(() => confirm([broccoli.id]));
      expect(
        screen.getByRole('button', { name: 'Brócoli agregado a la nevera' }),
      ).toBeVisible();

      act(() => vi.advanceTimersByTime(1200));
      expect(
        screen.getByRole('button', { name: QUITAR_BROCOLI }),
      ).toBeVisible();
    });

    it('mientras confirma, otro toque no quita lo agregado', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      const onToggle = vi.fn();
      const props = {
        ingredients: all,
        disabled: false,
        onToggle,
      };
      const { rerender } = render(
        <IngredientPicker {...props} selectedIds={new Set()} />,
      );
      await userEvent.click(
        screen.getByRole('button', { name: AGREGAR_BROCOLI }),
      );
      rerender(
        <IngredientPicker {...props} selectedIds={new Set([broccoli.id])} />,
      );

      await userEvent.click(
        screen.getByRole('button', { name: 'Brócoli agregado a la nevera' }),
      );

      expect(onToggle).toHaveBeenCalledTimes(1);
    });

    it('si no se pudo agregar, no confirma', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      renderPicker([]);

      await userEvent.click(
        screen.getByRole('button', { name: AGREGAR_BROCOLI }),
      );

      expect(
        screen.getByRole('button', { name: AGREGAR_BROCOLI }),
      ).toBeVisible();
    });
  });
});
