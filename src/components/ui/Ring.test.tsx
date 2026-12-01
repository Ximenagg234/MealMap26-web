import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Ring } from './Ring';

const arc = (container: HTMLElement) =>
  container.querySelector('circle.stroke-current');

describe('Ring', () => {
  it('dibuja el avance como un arco del círculo', () => {
    const { container } = render(
      <Ring fraction={0.25} size={40} strokeWidth={4} />,
    );

    const circumference = 2 * Math.PI * 18;
    expect(container.querySelector('svg')).toHaveAttribute(
      'data-fraction',
      '0.25',
    );
    expect(arc(container)).toHaveAttribute(
      'stroke-dashoffset',
      String(circumference * 0.75),
    );
  });

  it('muestra su contenido en el centro', () => {
    render(
      <Ring fraction={0.5}>
        <span>30</span>
      </Ring>,
    );

    expect(screen.getByText('30')).toBeVisible();
  });

  it('se detiene en el 100 % aunque el avance lo pase', () => {
    const { container } = render(
      <Ring fraction={1.4} colorClass="text-primary" />,
    );

    expect(container.querySelector('svg')).toHaveAttribute(
      'data-fraction',
      '1',
    );
  });

  it('con avance en 0 solo muestra la pista', () => {
    const { container } = render(<Ring fraction={0} />);

    expect(arc(container)).toBeNull();
  });

  it('sin meta dibuja la pista punteada y ningún arco', () => {
    const { container } = render(<Ring fraction={null} />);

    expect(arc(container)).toBeNull();
    expect(container.querySelector('circle')).toHaveAttribute(
      'stroke-dasharray',
      '3 4',
    );
    expect(container.firstElementChild).toHaveClass('text-muted');
  });

  it('usa el color de acento mientras no se pase de la meta', () => {
    const { container } = render(<Ring fraction={1.05} />);

    expect(container.firstElementChild).toHaveClass('text-focus');
  });

  it('pasa a color de aviso cuando se supera la meta con holgura', () => {
    const { container } = render(<Ring fraction={1.25} />);

    expect(container.firstElementChild).toHaveClass('text-danger');
  });

  it('respeta el color que se le pida', () => {
    const { container } = render(
      <Ring fraction={1.25} colorClass="text-macro-protein" />,
    );

    expect(container.firstElementChild).toHaveClass('text-macro-protein');
    expect(container.firstElementChild).not.toHaveClass('text-danger');
  });
});
