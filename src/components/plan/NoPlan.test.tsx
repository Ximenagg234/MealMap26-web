import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { formatNumber } from '@/lib/catalog';
import { EMPTY_GOALS } from '@/lib/macros';
import { macroGoals } from '@/test/fixtures';
import { NoPlan } from './NoPlan';

const renderNoPlan = (
  props: Partial<Parameters<typeof NoPlan>[0]> = {},
  onGenerate = vi.fn(),
) =>
  render(
    <NoPlan
      goals={macroGoals}
      goalsMissing={false}
      loading={false}
      onGenerate={onGenerate}
      {...props}
    />,
  );

describe('NoPlan', () => {
  it('muestra las metas con las que se armará el plan', () => {
    renderNoPlan();

    expect(screen.getByText(`${formatNumber(2000)} kcal al día`)).toBeVisible();
    expect(screen.getByText('150 g')).toBeVisible();
    expect(screen.getByText('200 g')).toBeVisible();
    expect(screen.getByText('67 g')).toBeVisible();
  });

  it('genera el plan al pulsar el botón', async () => {
    const onGenerate = vi.fn();
    renderNoPlan({}, onGenerate);

    await userEvent.click(screen.getByRole('button', { name: 'Generar plan' }));

    expect(onGenerate).toHaveBeenCalledTimes(1);
  });

  it('si faltan metas envía al perfil y no muestra ningún resumen', () => {
    renderNoPlan({ goals: EMPTY_GOALS, goalsMissing: true });

    expect(
      screen.getByRole('link', { name: 'Configurar mis metas' }),
    ).toHaveAttribute('href', '/perfil');
    expect(screen.queryByText(/kcal al día/)).toBeNull();
  });

  it('si no se pudieron leer las metas deja generar sin mostrar un resumen', () => {
    renderNoPlan({ goals: EMPTY_GOALS });

    expect(screen.getByRole('button', { name: 'Generar plan' })).toBeEnabled();
    expect(screen.queryByText(/kcal al día/)).toBeNull();
  });
});
