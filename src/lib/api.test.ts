import { describe, expect, it, vi } from 'vitest';
import { jsonResponse, mockFetch } from '@/test/helpers';
import { ApiError, apiRequest } from './api';

const UNAVAILABLE = /No pudimos conectar con el servidor/;

describe('apiRequest', () => {
  it('llama a la API a través del proxy y devuelve el JSON', async () => {
    const fetchMock = mockFetch(jsonResponse({ ok: true }));

    await expect(apiRequest('/recipes')).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith('/backend/recipes', {
      method: 'GET',
      headers: {},
      body: undefined,
    });
  });

  it('envía el cuerpo como JSON y el token en el encabezado', async () => {
    const fetchMock = mockFetch(jsonResponse({}, 201));

    await apiRequest('/fridge', {
      method: 'POST',
      body: { ingredientId: '1' },
      token: 'abc',
    });

    expect(fetchMock).toHaveBeenCalledWith('/backend/fridge', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer abc',
      },
      body: '{"ingredientId":"1"}',
    });
  });

  it('devuelve undefined en una respuesta sin contenido', async () => {
    mockFetch(jsonResponse(null, 204));

    await expect(apiRequest('/auth/logout')).resolves.toBeUndefined();
  });

  it.each([
    [
      'un mensaje',
      { message: 'El email ya está registrado' },
      'El email ya está registrado',
    ],
    ['una lista de mensajes', { message: ['uno', 'dos'] }, 'uno. dos'],
    ['un cuerpo sin mensaje', {}, 'No pudimos completar la solicitud.'],
  ])('traduce un error con %s', async (_case, body, message) => {
    mockFetch(jsonResponse(body, 400));

    await expect(apiRequest('/x')).rejects.toEqual(new ApiError(400, message));
  });

  it('usa un mensaje genérico si el error no trae JSON', async () => {
    mockFetch(new Response('<html>', { status: 404 }));

    await expect(apiRequest('/x')).rejects.toThrow(
      'No pudimos completar la solicitud.',
    );
  });

  it('no expone detalles de un error del servidor', async () => {
    mockFetch(jsonResponse({ message: 'stack interno' }, 500));

    await expect(apiRequest('/x')).rejects.toThrow(UNAVAILABLE);
  });

  it('avisa cuando no hay conexión', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));

    await expect(apiRequest('/x')).rejects.toMatchObject({ status: 0 });
  });
});
