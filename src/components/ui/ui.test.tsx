import { render, screen } from '@testing-library/react';
import { Hammer } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { Alert } from './Alert';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { PageHeader } from './PageHeader';
import { TextField } from './TextField';

describe('componentes de interfaz', () => {
  it('el botón en carga queda deshabilitado y ocupado', () => {
    render(<Button loading>Entrar</Button>);

    const button = screen.getByRole('button', { name: 'Entrar' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('el campo asocia la etiqueta y el error', () => {
    render(<TextField label="Correo" error="Escribe un correo válido" />);

    const input = screen.getByLabelText('Correo');
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('Escribe un correo válido');
  });

  it('el campo sin error no se marca como inválido', () => {
    render(<TextField label="Correo" />);

    expect(screen.getByLabelText('Correo')).toBeValid();
  });

  it('la alerta se anuncia', () => {
    render(<Alert message="Algo salió mal" />);

    expect(screen.getByRole('alert')).toHaveTextContent('Algo salió mal');
  });

  it('el encabezado y el estado vacío muestran su contenido', () => {
    render(
      <>
        <PageHeader title="Recetas" description="Catálogo" />
        <EmptyState icon={Hammer} title="Vacío" description="Sin datos">
          <button type="button">Crear</button>
        </EmptyState>
      </>,
    );

    expect(screen.getByRole('heading', { name: 'Recetas' })).toBeVisible();
    expect(screen.getByText('Catálogo')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Crear' })).toBeVisible();
  });
});
