import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MacroDots } from './MacroDots';

const macros = { calories: 450.7, protein: 23.8, carbs: 41.6, fat: 20.7 };

describe('MacroDots', () => {
  it('muestra proteína, carbohidratos y grasas con sus gramos', () => {
    render(<MacroDots macros={macros} />);

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('Proteína');
    expect(items[0]).toHaveTextContent('23,8 g');
    expect(items[1]).toHaveTextContent('Carbohidratos');
    expect(items[1]).toHaveTextContent('41,6 g');
    expect(items[2]).toHaveTextContent('Grasas');
    expect(items[2]).toHaveTextContent('20,7 g');
  });

  it('no repite las calorías, que se muestran aparte', () => {
    render(<MacroDots macros={macros} />);

    expect(screen.queryByText(/kcal/)).toBeNull();
    expect(screen.queryByText('Calorías')).toBeNull();
  });

  it('da a cada macro su propio color', () => {
    const { container } = render(<MacroDots macros={macros} />);

    expect(container.querySelector('.bg-macro-protein')).not.toBeNull();
    expect(container.querySelector('.bg-macro-carbs')).not.toBeNull();
    expect(container.querySelector('.bg-macro-fat')).not.toBeNull();
  });
});
