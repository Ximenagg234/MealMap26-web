import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toUploadableJpeg } from '@/lib/images';
import { jsonResponse, routeFetch, signIn } from '@/test/helpers';
import { PhotoButton } from './PhotoButton';

vi.mock('@/lib/images', async (original) => ({
  ...(await original()),
  toUploadableJpeg: vi.fn(),
}));

const file = new File(['x'], 'plato.png', { type: 'image/png' });

describe('subir la foto de una receta', () => {
  beforeEach(() => {
    signIn('ADMIN');
    vi.mocked(toUploadableJpeg).mockResolvedValue('abcd');
  });

  it('envía la foto reducida y avisa su nueva ruta', async () => {
    const fetchMock = routeFetch({
      'PUT /recipes/rec-1/photo': jsonResponse({ imageUrl: '/photos/nueva' }),
    });
    const onUploaded = vi.fn();
    render(
      <PhotoButton recipeId="rec-1" hasPhoto={false} onUploaded={onUploaded} />,
    );

    await userEvent.upload(screen.getByLabelText('Subir foto'), file);

    await vi.waitFor(() =>
      expect(onUploaded).toHaveBeenCalledWith('/photos/nueva'),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/backend/recipes/rec-1/photo',
      expect.objectContaining({ body: JSON.stringify({ data: 'abcd' }) }),
    );
  });

  it('muestra el error si no se puede subir', async () => {
    routeFetch({
      'PUT /recipes/rec-1/photo': jsonResponse(
        { message: 'La foto debe ser un JPEG' },
        400,
      ),
    });
    render(<PhotoButton recipeId="rec-1" hasPhoto onUploaded={vi.fn()} />);
    const input = screen.getByLabelText('Cambiar foto');
    // Cancelar el selector no hace nada
    await userEvent.upload(input, []);
    fireEvent.change(input, { target: { files: null } });

    await userEvent.upload(input, file);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La foto debe ser un JPEG',
    );
  });
});
