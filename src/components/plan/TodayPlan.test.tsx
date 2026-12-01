import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { formatNumber } from '@/lib/catalog';
import { EMPTY_GOALS } from '@/lib/macros';
import { macroGoals, weeklyPlan } from '@/test/fixtures';
import { jsonResponse, routeFetch, signIn } from '@/test/helpers';
import { TodayPlan } from './TodayPlan';

const NO_PLAN = jsonResponse({ message: 'No tienes un plan' }, 404);

// Miércoles 2 de diciembre de 2026: el día 3 de la semana
const WEDNESDAY = new Date(2026, 11, 2, 12);

describe('TodayPlan', () => {
  beforeEach(() => {
    signIn('USER');
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(WEDNESDAY);
  });

  it('muestra "Cargando…" mientras pide el plan', () => {
    routeFetch({
      'GET /meal-plan': jsonResponse(weeklyPlan),
      'GET /users/me/macros': jsonResponse(macroGoals),
    });
    render(<TodayPlan />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando…');
  });

  it('muestra las comidas de hoy y el avance frente a las metas', async () => {
    routeFetch({
      'GET /meal-plan': jsonResponse(weeklyPlan),
      'GET /users/me/macros': jsonResponse(macroGoals),
    });
    render(<TodayPlan />);

    expect(
      await screen.findByRole('link', { name: /Receta breakfast 3/ }),
    ).toBeVisible();
    expect(
      screen.queryByRole('link', { name: /Receta breakfast 1/ }),
    ).toBeNull();
    expect(screen.getByRole('region', { name: 'Calorías' })).toHaveTextContent(
      `${formatNumber(1830)} / ${formatNumber(2000)}`,
    );
    expect(document.querySelectorAll('svg[data-fraction]')).toHaveLength(4);
  });

  it('pone primero el avance del día y después las comidas', async () => {
    routeFetch({
      'GET /meal-plan': jsonResponse(weeklyPlan),
      'GET /users/me/macros': jsonResponse(macroGoals),
    });
    render(<TodayPlan />);

    const progress = await screen.findByRole('heading', {
      name: 'Avance de hoy',
    });
    const meals = screen.getByRole('heading', { name: 'Comidas de hoy' });

    expect(
      progress.compareDocumentPosition(meals) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('enlaza al plan completo', async () => {
    routeFetch({
      'GET /meal-plan': jsonResponse(weeklyPlan),
      'GET /users/me/macros': jsonResponse(macroGoals),
    });
    render(<TodayPlan />);

    expect(
      await screen.findByRole('link', { name: 'Ver el plan completo' }),
    ).toHaveAttribute('href', '/plan');
  });

  it('sin plan lleva a generarlo', async () => {
    routeFetch({
      'GET /meal-plan': NO_PLAN,
      'GET /users/me/macros': jsonResponse(macroGoals),
    });
    render(<TodayPlan />);

    expect(
      await screen.findByRole('link', { name: 'Generar mi plan' }),
    ).toHaveAttribute('href', '/plan');
    expect(screen.getByText('Aún no tienes un plan')).toBeVisible();
  });

  it('sin plan y sin metas lleva a configurarlas', async () => {
    routeFetch({
      'GET /meal-plan': NO_PLAN,
      'GET /users/me/macros': jsonResponse(EMPTY_GOALS),
    });
    render(<TodayPlan />);

    expect(
      await screen.findByRole('link', { name: 'Configurar mis metas' }),
    ).toHaveAttribute('href', '/perfil');
    expect(screen.queryByRole('link', { name: 'Generar mi plan' })).toBeNull();
  });

  it('muestra el error y permite reintentar', async () => {
    let attempts = 0;
    routeFetch({
      'GET /meal-plan': () =>
        attempts++ === 0
          ? jsonResponse({ message: 'Error' }, 500)
          : jsonResponse(weeklyPlan),
      'GET /users/me/macros': jsonResponse(macroGoals),
    });
    const user = userEvent.setup();
    render(<TodayPlan />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos conectar con el servidor',
    );
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(
      await screen.findByRole('link', { name: /Receta breakfast 3/ }),
    ).toBeVisible();
  });
});
