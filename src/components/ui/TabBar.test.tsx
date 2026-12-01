import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TabBar, tabId } from './TabBar';

const TABS = ['Mi plan', 'Lista de compras'];

describe('TabBar', () => {
  it('muestra las pestañas y marca la elegida', () => {
    render(
      <TabBar
        label="Secciones del plan"
        tabs={TABS}
        selected="Lista de compras"
        onSelect={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('tablist', { name: 'Secciones del plan' }),
    ).toBeVisible();
    expect(
      screen.getByRole('tab', { name: 'Lista de compras' }),
    ).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Mi plan' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });

  it('avisa qué pestaña se eligió', async () => {
    const onSelect = vi.fn();
    render(
      <TabBar
        label="Secciones"
        tabs={TABS}
        selected="Mi plan"
        onSelect={onSelect}
      />,
    );

    await userEvent.click(
      screen.getByRole('tab', { name: 'Lista de compras' }),
    );

    expect(onSelect).toHaveBeenCalledWith('Lista de compras');
  });

  it('arma ids sin espacios para enlazar el panel', () => {
    render(
      <TabBar
        label="Secciones"
        tabs={TABS}
        selected="Mi plan"
        onSelect={vi.fn()}
      />,
    );

    expect(tabId('Lista de compras')).toBe('tab-Lista-de-compras');
    expect(
      screen.getByRole('tab', { name: 'Lista de compras' }),
    ).toHaveAttribute('id', 'tab-Lista-de-compras');
  });
});
