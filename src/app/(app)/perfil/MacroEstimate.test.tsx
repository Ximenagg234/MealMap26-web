import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { formatNumber } from '@/lib/catalog';
import { MacroEstimate } from './MacroEstimate';

const goals = {
  dailyCalories: 2000,
  dailyProtein: 150,
  dailyCarbs: 200,
  dailyFat: 67,
};

describe('MacroEstimate', () => {
  it('suma las calorías que aportan los macros', () => {
    render(<MacroEstimate goals={goals} />);

    expect(
      screen.getByText(`Tus macros suman ≈ ${formatNumber(2003)} kcal`),
    ).toBeVisible();
  });

  it('muestra qué parte de las calorías aporta cada macro', () => {
    render(<MacroEstimate goals={goals} />);

    expect(screen.getByText('Proteína 30 %')).toBeVisible();
    expect(screen.getByText('Carbohidratos 40 %')).toBeVisible();
    expect(screen.getByText('Grasas 30 %')).toBeVisible();
  });

  it('dibuja una franja de color por macro con su proporción', () => {
    const { container } = render(<MacroEstimate goals={goals} />);

    expect(container.querySelector('.bg-macro-protein')).toHaveStyle({
      width: '30%',
    });
    expect(container.querySelector('.bg-macro-carbs')).toHaveStyle({
      width: '40%',
    });
  });

  it('no avisa si los macros cuadran con las calorías', () => {
    render(<MacroEstimate goals={goals} />);

    expect(screen.queryByText(/Queda lejos/)).toBeNull();
  });

  it('tolera una diferencia de hasta el 10 %', () => {
    render(<MacroEstimate goals={{ ...goals, dailyCalories: 2200 }} />);

    expect(screen.queryByText(/Queda lejos/)).toBeNull();
  });

  it('avisa si los macros se alejan de las calorías', () => {
    render(<MacroEstimate goals={{ ...goals, dailyCalories: 3000 }} />);

    expect(
      screen.getByText(
        `Queda lejos de tu meta de ${formatNumber(3000)} kcal: ajusta las calorías o los macros para que cuadren.`,
      ),
    ).toBeVisible();
  });

  it('con todos los macros en 0 no divide entre cero', () => {
    render(
      <MacroEstimate
        goals={{ ...goals, dailyProtein: 0, dailyCarbs: 0, dailyFat: 0 }}
      />,
    );

    expect(screen.getByText('Proteína 0 %')).toBeVisible();
    expect(screen.getByText(/Queda lejos/)).toBeVisible();
  });
});
