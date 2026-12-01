import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Ring } from './Ring';

describe('Ring', () => {
  it('expone el avance como una barra de progreso de 0 a 100', () => {
    render(<Ring fraction={0.25} label="Proteína" />);

    const bar = screen.getByRole('progressbar', { name: 'Proteína' });
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuenow', '25');
  });

  it('muestra su contenido en el centro', () => {
    render(
      <Ring fraction={0.5} label="Calorías">
        <span>30</span>
      </Ring>,
    );

    expect(screen.getByText('30')).toBeVisible();
  });

  it('se detiene en el 100 % aunque el avance lo pase', () => {
    render(<Ring fraction={1.4} label="Grasas" colorClass="text-primary" />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '100',
    );
  });

  it('con avance en 0 queda vacío', () => {
    render(<Ring fraction={0} label="Grasas" />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '0',
    );
  });

  it('sin meta queda indeterminado', () => {
    render(<Ring fraction={null} label="Grasas" />);

    expect(screen.getByRole('progressbar')).not.toHaveAttribute(
      'aria-valuenow',
    );
  });

  it('no avisa mientras no se pase de la meta con holgura', () => {
    render(<Ring fraction={1.05} label="Calorías" />);

    expect(screen.getByRole('progressbar')).not.toHaveAttribute(
      'aria-valuetext',
    );
  });

  it('avisa con palabras cuando se supera la meta con holgura', () => {
    render(<Ring fraction={1.25} label="Calorías" />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      '125 %, por encima de la meta',
    );
  });

  it('sin nombre es solo decoración y no es una barra de progreso', () => {
    render(
      <Ring fraction={0.5}>
        <span>30</span>
      </Ring>,
    );

    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});
