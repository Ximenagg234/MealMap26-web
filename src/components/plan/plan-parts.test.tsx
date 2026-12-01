import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EMPTY_GOALS } from '@/lib/macros';
import { formatNumber } from '@/lib/catalog';
import { macroGoals, weeklyPlan } from '@/test/fixtures';
import { DayMeals } from './DayMeals';
import { DaySelector } from './DaySelector';
import { DayTotals } from './DayTotals';

describe('DaySelector', () => {
  it('muestra los siete días y marca el elegido y el de hoy', () => {
    render(<DaySelector selected={2} today={5} onSelect={vi.fn()} />);

    expect(screen.getAllByRole('button')).toHaveLength(7);
    expect(screen.getByRole('button', { name: 'Martes' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Lunes' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('button', { name: 'Viernes' })).toHaveAttribute(
      'aria-current',
      'date',
    );
    expect(screen.getByRole('button', { name: 'Sábado' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('avisa qué día se eligió', async () => {
    const onSelect = vi.fn();
    render(<DaySelector selected={1} today={1} onSelect={onSelect} />);

    await userEvent.click(screen.getByRole('button', { name: 'Jueves' }));

    expect(onSelect).toHaveBeenCalledWith(4);
  });
});

describe('DayMeals', () => {
  it('lista las cuatro comidas con enlace a su receta', () => {
    render(<DayMeals meals={weeklyPlan.days[2].meals} />);

    for (const label of ['Desayuno', 'Almuerzo', 'Cena', 'Snack']) {
      expect(screen.getByText(label)).toBeVisible();
    }
    expect(
      screen.getByRole('link', { name: /Receta breakfast 3/ }),
    ).toHaveAttribute('href', '/recetas/rec-breakfast-3');
    expect(screen.getAllByRole('link')).toHaveLength(4);
  });
});

describe('DayTotals', () => {
  const totals = { calories: 1850, protein: 160, carbs: 100, fat: 80 };

  it('compara cada macro del día con su meta', () => {
    render(<DayTotals totals={totals} goals={macroGoals} />);

    expect(
      screen.getByText(`${formatNumber(1850)} / ${formatNumber(2000)} kcal`),
    ).toBeVisible();
    expect(screen.getByText('160 / 150 g')).toBeVisible();
    expect(screen.getAllByRole('progressbar')).toHaveLength(4);
  });

  it('llena la barra según el avance y la detiene en el 100 %', () => {
    render(<DayTotals totals={totals} goals={macroGoals} />);

    const calories = screen.getByRole('progressbar', {
      name: 'Avance de calorías',
    });
    const protein = screen.getByRole('progressbar', {
      name: 'Avance de proteína',
    });
    expect(calories).toHaveAttribute('aria-valuenow', '1850');
    expect(calories.firstElementChild).toHaveStyle({ width: '92.5%' });
    expect(protein).toHaveAttribute('aria-valuenow', '150');
    expect(protein.firstElementChild).toHaveStyle({ width: '100%' });
  });

  it('con una meta en 0 no divide entre cero', () => {
    render(
      <DayTotals totals={totals} goals={{ ...macroGoals, dailyFat: 0 }} />,
    );

    const fat = screen.getByRole('progressbar', { name: 'Avance de grasas' });
    expect(fat.firstElementChild).toHaveStyle({ width: '0%' });
  });

  it('sin metas muestra solo los totales y ninguna barra', () => {
    render(<DayTotals totals={totals} goals={EMPTY_GOALS} />);

    expect(screen.getByText(`${formatNumber(1850)} kcal`)).toBeVisible();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});
