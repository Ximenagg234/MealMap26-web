import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Logo } from './Logo';
import { Splash } from './Splash';

describe('marca', () => {
  it('el logo se lee como el nombre completo', () => {
    render(<Logo />);
    expect(screen.getByText('Antojo')).toBeInTheDocument();
  });

  it('la portada no estorba ni se anuncia', () => {
    const { container } = render(<Splash />);
    expect(container.firstChild).toHaveAttribute('aria-hidden');
    expect(container.firstChild).toHaveClass('pointer-events-none');
    expect(container).toHaveTextContent('¿qué se te antoja hoy?');
  });
});
