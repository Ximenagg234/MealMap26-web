import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { weeklyPlan } from '@/test/fixtures';
import { DayMeals } from './DayMeals';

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

  it('muestra el tiempo de preparación junto al momento del día', () => {
    render(<DayMeals meals={weeklyPlan.days[0].meals} />);

    expect(screen.getAllByText('15 min')).toHaveLength(4);
  });

  it('muestra las calorías y los tres macros de cada comida', () => {
    render(<DayMeals meals={weeklyPlan.days[0].meals} />);

    const breakfast = screen.getByRole('link', { name: /Receta breakfast 1/ });
    expect(within(breakfast).getByText('450 kcal')).toBeVisible();
    expect(within(breakfast).getByText('35 g')).toBeVisible();
    expect(within(breakfast).getByText('50 g')).toBeVisible();
    expect(within(breakfast).getByText('15 g')).toBeVisible();
  });

  it('no repite las cuatro etiquetas de macros de las tarjetas de receta', () => {
    render(<DayMeals meals={weeklyPlan.days[0].meals} />);

    expect(screen.queryByText('Calorías')).toBeNull();
  });
});
