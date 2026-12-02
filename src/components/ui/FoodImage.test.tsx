import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FoodImage } from './FoodImage';

const URL = 'https://ejemplo.test/foto.jpg';

describe('FoodImage', () => {
  it('muestra la foto y, si no carga, el reemplazo', () => {
    const { container } = render(
      <FoodImage url={URL} className="size-10" fallback={<span>🍅</span>} />,
    );
    const image = container.querySelector('img')!;
    expect(image).toHaveAttribute('src', URL);

    fireEvent.error(image);

    expect(container.querySelector('img')).toBeNull();
    expect(container).toHaveTextContent('🍅');
  });

  it('sin foto ni reemplazo no pinta nada', () => {
    const { container } = render(<FoodImage url={null} className="size-10" />);
    expect(container).toBeEmptyDOMElement();
  });
});
