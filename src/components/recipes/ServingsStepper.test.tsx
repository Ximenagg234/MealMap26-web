import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ServingsStepper } from './ServingsStepper';

describe('ServingsStepper', () => {
  it('muestra las porciones y las anuncia al cambiar', () => {
    render(<ServingsStepper value={4} onChange={vi.fn()} />);

    expect(screen.getByText('4')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('group', { name: 'Porciones' })).toBeVisible();
  });

  it('suma y resta de una en una', async () => {
    const onChange = vi.fn();
    render(<ServingsStepper value={4} onChange={onChange} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Más porciones' }),
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Menos porciones' }),
    );

    expect(onChange).toHaveBeenNthCalledWith(1, 5);
    expect(onChange).toHaveBeenNthCalledWith(2, 3);
  });

  it('no baja de 1', () => {
    render(<ServingsStepper value={1} onChange={vi.fn()} />);

    expect(
      screen.getByRole('button', { name: 'Menos porciones' }),
    ).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Más porciones' })).toBeEnabled();
  });

  it('no sube de 12', () => {
    render(<ServingsStepper value={12} onChange={vi.fn()} />);

    expect(
      screen.getByRole('button', { name: 'Más porciones' }),
    ).toBeDisabled();
  });

  it('acepta un tope mayor cuando la receta ya rinde más', () => {
    render(<ServingsStepper value={12} max={20} onChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Más porciones' })).toBeEnabled();
  });
});
