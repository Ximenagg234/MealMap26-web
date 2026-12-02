import { beforeEach, describe, expect, it } from 'vitest';
import { EMPTY_PREFERENCES } from '@/lib/preferences';
import { jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { usePreferencesStore } from './preferences-store';

const saved = {
  dietPreference: 'VEGETARIAN' as const,
  avoidedAllergens: ['GLUTEN' as const],
  preferencesCompleted: true,
};

describe('store de restricciones alimentarias', () => {
  beforeEach(() => {
    signIn('USER');
    usePreferencesStore.setState({
      preferences: EMPTY_PREFERENCES,
      status: 'idle',
      error: null,
    });
  });

  it('empieza sin restricciones y sin responder', () => {
    expect(usePreferencesStore.getState()).toMatchObject({
      preferences: EMPTY_PREFERENCES,
      status: 'idle',
    });
  });

  it('carga las restricciones de la persona', async () => {
    const fetchMock = mockFetch(jsonResponse(saved));

    await usePreferencesStore.getState().load();

    expect(fetchMock.mock.calls[0][0]).toBe('/backend/users/me/preferences');
    expect(usePreferencesStore.getState()).toMatchObject({
      preferences: saved,
      status: 'ready',
    });
  });

  it('olvida las anteriores mientras vuelve a cargar', async () => {
    usePreferencesStore.setState({ preferences: saved, status: 'ready' });
    let seen = usePreferencesStore.getState().preferences;
    mockFetch(jsonResponse(saved));

    const loading = usePreferencesStore.getState().load();
    seen = usePreferencesStore.getState().preferences;
    await loading;

    expect(seen).toEqual(EMPTY_PREFERENCES);
  });

  it('guarda el error si no se pueden leer', async () => {
    mockFetch(jsonResponse({ message: 'Falló' }, 403));

    await usePreferencesStore.getState().load();

    expect(usePreferencesStore.getState()).toMatchObject({
      status: 'error',
      error: 'Falló',
    });
  });

  it('guarda las restricciones y deja la pregunta como respondida', async () => {
    const fetchMock = mockFetch(jsonResponse(saved));

    await usePreferencesStore.getState().save({
      dietPreference: 'VEGETARIAN',
      avoidedAllergens: ['GLUTEN'],
    });

    expect(fetchMock.mock.calls[0][0]).toBe('/backend/users/me/preferences');
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: 'PATCH' });
    expect(usePreferencesStore.getState().preferences).toEqual(saved);
  });

  it('lanza el error de la API para que el formulario lo muestre', async () => {
    mockFetch(jsonResponse({ message: 'Alérgeno desconocido' }, 400));

    await expect(
      usePreferencesStore
        .getState()
        .save({ dietPreference: 'OMNIVORE', avoidedAllergens: [] }),
    ).rejects.toThrow('Alérgeno desconocido');
  });
});
