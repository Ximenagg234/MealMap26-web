import { beforeEach, describe, expect, it } from 'vitest';
import { weeklyPlan } from '@/test/fixtures';
import { jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { useMealPlanStore } from './meal-plan-store';

describe('store del plan semanal', () => {
  beforeEach(() => signIn('USER'));

  it('empieza sin plan y sin cargar', () => {
    expect(useMealPlanStore.getState()).toMatchObject({
      plan: null,
      status: 'idle',
      error: null,
    });
  });

  it('carga el plan de la semana', async () => {
    const fetchMock = mockFetch(jsonResponse(weeklyPlan));

    await useMealPlanStore.getState().load();

    expect(fetchMock.mock.calls[0][0]).toBe('/backend/meal-plan');
    expect(useMealPlanStore.getState()).toMatchObject({
      plan: weeklyPlan,
      status: 'ready',
    });
  });

  it('trata un 404 como "sin plan" y no como un error', async () => {
    mockFetch(jsonResponse({ message: 'No tienes un plan' }, 404));

    await useMealPlanStore.getState().load();

    expect(useMealPlanStore.getState()).toMatchObject({
      plan: null,
      status: 'ready',
      error: null,
    });
  });

  it('guarda el error de cualquier otra respuesta', async () => {
    mockFetch(jsonResponse({ message: 'Sesión vencida' }, 403));

    await useMealPlanStore.getState().load();

    expect(useMealPlanStore.getState()).toMatchObject({
      plan: null,
      status: 'error',
      error: 'Sesión vencida',
    });
  });

  it('olvida el plan anterior al volver a cargar', async () => {
    useMealPlanStore.setState({ plan: weeklyPlan, status: 'ready' });
    mockFetch(jsonResponse({ message: 'Sesión vencida' }, 403));

    await useMealPlanStore.getState().load();

    expect(useMealPlanStore.getState().plan).toBeNull();
  });

  it('genera el plan y lo deja en el estado', async () => {
    const fetchMock = mockFetch(jsonResponse(weeklyPlan, 201));

    await useMealPlanStore.getState().generate();

    expect(fetchMock.mock.calls[0]).toEqual([
      '/backend/meal-plan/generate',
      expect.objectContaining({ method: 'POST' }),
    ]);
    expect(useMealPlanStore.getState()).toMatchObject({
      plan: weeklyPlan,
      status: 'ready',
    });
  });

  it('lanza el error de la API al generar y conserva el plan actual', async () => {
    useMealPlanStore.setState({ plan: weeklyPlan, status: 'ready' });
    mockFetch(jsonResponse({ message: 'No hay recetas en el catálogo' }, 400));

    await expect(useMealPlanStore.getState().generate()).rejects.toThrow(
      'No hay recetas en el catálogo',
    );

    expect(useMealPlanStore.getState().plan).toEqual(weeklyPlan);
  });
});
