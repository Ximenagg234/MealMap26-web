import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ThemeCard } from './ThemeCard';

describe('ThemeCard', () => {
  it('empieza siguiendo al sistema', () => {
    render(<ThemeCard />);

    expect(screen.getByRole('radio', { name: 'Sistema' })).toBeChecked();
    expect(document.documentElement).not.toHaveAttribute('data-theme');
  });

  it('al elegir un tema lo aplica y lo recuerda', async () => {
    const user = userEvent.setup();
    render(<ThemeCard />);

    await user.click(screen.getByRole('radio', { name: 'Oscuro' }));

    expect(screen.getByRole('radio', { name: 'Oscuro' })).toBeChecked();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem('mealmap-theme')).toContain('"dark"');
  });

  it('al volver a Sistema deja que mande el sistema', async () => {
    const user = userEvent.setup();
    render(<ThemeCard />);

    await user.click(screen.getByRole('radio', { name: 'Claro' }));
    await user.click(screen.getByRole('radio', { name: 'Sistema' }));

    expect(document.documentElement).not.toHaveAttribute('data-theme');
  });
});
