import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Notice } from './Notice';

describe('Notice', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('muestra el mensaje como un aviso de estado', () => {
    render(<Notice message="Guardamos tus metas." />);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Guardamos tus metas.',
    );
  });

  it('se va solo pasados unos segundos', () => {
    vi.useFakeTimers();
    render(<Notice message="Guardamos tus metas." />);

    act(() => {
      vi.advanceTimersByTime(4000);
    });

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('se cierra al pulsar el botón de cerrar', async () => {
    const user = userEvent.setup();
    render(<Notice message="Guardamos tus metas." />);

    await user.click(screen.getByRole('button', { name: 'Cerrar aviso' }));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
