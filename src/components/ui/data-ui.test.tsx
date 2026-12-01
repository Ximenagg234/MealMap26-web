import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './ConfirmDialog';
import { DataState } from './DataState';
import { Notice } from './Notice';
import { Pagination } from './Pagination';
import { SelectField } from './SelectField';

describe('Notice', () => {
  it('anuncia la confirmación', () => {
    render(<Notice message="Guardado" />);

    expect(screen.getByRole('status')).toHaveTextContent('Guardado');
  });
});

describe('SelectField', () => {
  const options = [{ value: 'a', label: 'Opción A' }];

  it('muestra el texto inicial y las opciones', () => {
    render(<SelectField label="Tipo" placeholder="Elige" options={options} />);

    expect(screen.getByLabelText('Tipo')).toBeValid();
    expect(screen.getByRole('option', { name: 'Elige' })).toBeVisible();
    expect(screen.getByRole('option', { name: 'Opción A' })).toBeVisible();
  });

  it('sin texto inicial no agrega opción vacía', () => {
    render(<SelectField label="Tipo" options={options} />);

    expect(screen.getAllByRole('option')).toHaveLength(1);
  });

  it('asocia el error al campo', () => {
    render(<SelectField label="Tipo" options={options} error="Elige uno" />);

    expect(screen.getByLabelText('Tipo')).toBeInvalid();
    expect(screen.getByLabelText('Tipo')).toHaveAccessibleDescription(
      'Elige uno',
    );
  });
});

describe('Pagination', () => {
  it('no se muestra con una sola página', () => {
    const { container } = render(
      <Pagination page={1} totalPages={1} onChange={vi.fn()} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('navega entre páginas y bloquea los extremos', async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <Pagination page={1} totalPages={3} onChange={onChange} />,
    );
    expect(screen.getByText('Página 1 de 3')).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Página anterior' }),
    ).toBeDisabled();

    await userEvent.click(
      screen.getByRole('button', { name: 'Página siguiente' }),
    );
    expect(onChange).toHaveBeenCalledWith(2);

    rerender(<Pagination page={3} totalPages={3} onChange={onChange} />);
    expect(
      screen.getByRole('button', { name: 'Página siguiente' }),
    ).toBeDisabled();
    await userEvent.click(
      screen.getByRole('button', { name: 'Página anterior' }),
    );
    expect(onChange).toHaveBeenCalledWith(2);
  });
});

describe('ConfirmDialog', () => {
  const props = {
    title: '¿Eliminar?',
    description: 'No se puede deshacer',
    confirmLabel: 'Eliminar',
  };

  it('enfoca cancelar y responde a los botones', async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmDialog {...props} onConfirm={onConfirm} onCancel={onCancel} />,
    );

    expect(
      screen.getByRole('alertdialog', { name: '¿Eliminar?' }),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    expect(onConfirm).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onCancel).toHaveBeenCalled();
  });

  it('Escape cierra el cuadro y otras teclas no', async () => {
    const onCancel = vi.fn();
    render(
      <ConfirmDialog {...props} onConfirm={vi.fn()} onCancel={onCancel} />,
    );

    await userEvent.keyboard('a');
    expect(onCancel).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe('DataState', () => {
  const base = {
    error: null,
    isEmpty: false,
    emptyTitle: 'Nada',
    emptyDescription: 'Sin datos',
    onRetry: vi.fn(),
  };

  it.each(['idle', 'loading'] as const)('muestra la carga en %s', (status) => {
    render(
      <DataState {...base} status={status} isEmpty>
        contenido
      </DataState>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Cargando');
  });

  it('mantiene la lista mientras recarga', () => {
    render(
      <DataState {...base} status="loading">
        contenido
      </DataState>,
    );

    expect(screen.getByText('contenido')).toBeVisible();
  });

  it('muestra el error y permite reintentar', async () => {
    const onRetry = vi.fn();
    render(
      <DataState {...base} status="error" error="Falló" onRetry={onRetry}>
        contenido
      </DataState>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Falló');
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('usa un mensaje genérico si no hay detalle del error', () => {
    render(
      <DataState {...base} status="error">
        contenido
      </DataState>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'No pudimos cargar los datos.',
    );
  });

  it('muestra el estado vacío', () => {
    render(
      <DataState {...base} status="ready" isEmpty>
        contenido
      </DataState>,
    );

    expect(screen.getByRole('heading', { name: 'Nada' })).toBeVisible();
  });

  it('en vez del aviso vacío puede mostrar un contenido propio', () => {
    render(
      <DataState
        status="ready"
        error={null}
        isEmpty
        emptyContent={<button type="button">Crear</button>}
        onRetry={vi.fn()}
      >
        contenido
      </DataState>,
    );

    expect(screen.getByRole('button', { name: 'Crear' })).toBeVisible();
    expect(screen.queryByText('contenido')).toBeNull();
  });

  it('muestra los datos cuando hay', () => {
    render(
      <DataState {...base} status="ready">
        contenido
      </DataState>,
    );

    expect(screen.getByText('contenido')).toBeVisible();
  });
});
