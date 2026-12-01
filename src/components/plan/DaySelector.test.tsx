import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DAY_NAMES, DAY_SHORT_NAMES } from '@/lib/meal-plan';
import { DaySelector, type DayChip } from './DaySelector';

const chips: DayChip[] = DAY_NAMES.map((name, index) => ({
  name,
  short: DAY_SHORT_NAMES[index],
  number: 30 + index,
  fraction: 0.5,
}));

describe('DaySelector', () => {
  it('muestra los siete días con su abreviatura y su número', () => {
    render(
      <DaySelector days={chips} selected={2} today={5} onSelect={vi.fn()} />,
    );

    expect(screen.getAllByRole('button')).toHaveLength(7);
    expect(screen.getByText('Mié')).toBeVisible();
    expect(screen.getByText('32')).toBeVisible();
  });

  it('marca el día elegido y el de hoy', () => {
    render(
      <DaySelector days={chips} selected={2} today={5} onSelect={vi.fn()} />,
    );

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

  it('dibuja un anillo por día con su avance', () => {
    const { container } = render(
      <DaySelector
        days={chips.map((chip, index) => ({
          ...chip,
          fraction: index === 0 ? null : 1.5,
        }))}
        selected={1}
        today={1}
        onSelect={vi.fn()}
      />,
    );

    const rings = container.querySelectorAll('svg');
    expect(rings).toHaveLength(7);
    expect(rings[0]).toHaveAttribute('data-fraction', '0');
    expect(rings[1]).toHaveAttribute('data-fraction', '1');
  });

  it('avisa qué día se eligió', async () => {
    const onSelect = vi.fn();
    render(
      <DaySelector days={chips} selected={1} today={1} onSelect={onSelect} />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Jueves' }));

    expect(onSelect).toHaveBeenCalledWith(4);
  });
});
