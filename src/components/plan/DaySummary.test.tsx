import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { formatNumber } from '@/lib/catalog';
import { EMPTY_GOALS } from '@/lib/macros';
import { macroGoals } from '@/test/fixtures';
import { DaySummary } from './DaySummary';

const totals = { calories: 1850.4, protein: 160, carbs: 100, fat: 80 };

const card = (name: string) =>
  screen.getByText(name).closest('li') as HTMLElement;

describe('DaySummary', () => {
  it('muestra las calorías del día frente a la meta, redondeadas', () => {
    render(<DaySummary totals={totals} goals={macroGoals} />);

    const calories = screen.getByRole('region', { name: 'Calorías' });
    expect(calories).toHaveTextContent(
      `${formatNumber(1850)} / ${formatNumber(2000)}`,
    );
    expect(calories).toHaveTextContent('kcal');
  });

  it('muestra una tarjeta por macro con sus gramos frente a la meta', () => {
    render(<DaySummary totals={totals} goals={macroGoals} />);

    expect(card('Proteína')).toHaveTextContent('160 g / 150 g');
    expect(card('Carbohidratos')).toHaveTextContent('100 g / 200 g');
    expect(card('Grasas')).toHaveTextContent('80 g / 67 g');
  });

  it('llena cada anillo según el avance y lo detiene en el 100 %', () => {
    render(<DaySummary totals={totals} goals={macroGoals} />);

    const fraction = (element: HTMLElement) =>
      element.querySelector('svg')?.getAttribute('data-fraction');
    expect(fraction(screen.getByRole('region', { name: 'Calorías' }))).toBe(
      String(1850.4 / 2000),
    );
    expect(fraction(card('Proteína'))).toBe('1');
    expect(fraction(card('Carbohidratos'))).toBe('0.5');
  });

  it('da a cada macro su color', () => {
    render(<DaySummary totals={totals} goals={macroGoals} />);

    expect(
      card('Proteína').querySelector('.text-macro-protein'),
    ).not.toBeNull();
    expect(
      card('Carbohidratos').querySelector('.text-macro-carbs'),
    ).not.toBeNull();
    expect(card('Grasas').querySelector('.text-macro-fat')).not.toBeNull();
  });

  it('con una meta en 0 deja el anillo vacío', () => {
    render(
      <DaySummary totals={totals} goals={{ ...macroGoals, dailyFat: 0 }} />,
    );

    expect(card('Grasas').querySelector('svg')).toHaveAttribute(
      'data-fraction',
      '0',
    );
    expect(card('Grasas')).toHaveTextContent('80 g / 0 g');
  });

  it('sin metas muestra solo los totales y anillos punteados', () => {
    const { container } = render(
      <DaySummary totals={totals} goals={EMPTY_GOALS} />,
    );

    expect(
      screen.getByRole('region', { name: 'Calorías' }),
    ).not.toHaveTextContent('/');
    expect(card('Proteína')).toHaveTextContent('160 g');
    expect(card('Proteína')).not.toHaveTextContent('/');
    expect(
      container.querySelectorAll('circle[stroke-dasharray="3 4"]'),
    ).toHaveLength(4);
  });
});
