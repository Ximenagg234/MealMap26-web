import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { formatNumber } from '@/lib/catalog';
import { EMPTY_GOALS } from '@/lib/macros';
import { macroGoals, shoppingItems, weeklyPlan } from '@/test/fixtures';
import { jsonResponse, routeFetch, signIn } from '@/test/helpers';
import MealPlanPage from './page';

const NO_PLAN = jsonResponse({ message: 'No tienes un plan' }, 404);

// Miércoles 2 de diciembre de 2026: el día 3 de la semana
const WEDNESDAY = new Date(2026, 11, 2, 12);

describe('página del plan semanal', () => {
  beforeEach(() => {
    signIn('USER');
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(WEDNESDAY);
  });

  it('muestra el plan con el día de hoy elegido', async () => {
    routeFetch({
      'GET /meal-plan': jsonResponse(weeklyPlan),
      'GET /users/me/macros': jsonResponse(macroGoals),
    });
    render(<MealPlanPage />);

    expect(
      await screen.findByRole('link', { name: /Receta breakfast 3/ }),
    ).toBeVisible();
    expect(screen.getByText('Semana del 30 de noviembre')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Miércoles' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getAllByRole('link')).toHaveLength(4);
  });

  it('cambia las comidas al elegir otro día', async () => {
    routeFetch({
      'GET /meal-plan': jsonResponse(weeklyPlan),
      'GET /users/me/macros': jsonResponse(macroGoals),
    });
    const user = userEvent.setup();
    render(<MealPlanPage />);
    await screen.findByRole('link', { name: /Receta breakfast 3/ });

    await user.click(screen.getByRole('button', { name: 'Lunes' }));

    expect(
      screen.getByRole('link', { name: /Receta breakfast 1/ }),
    ).toBeVisible();
    expect(
      screen.queryByRole('link', { name: /Receta breakfast 3/ }),
    ).toBeNull();
  });

  it('compara los totales del día con las metas', async () => {
    routeFetch({
      'GET /meal-plan': jsonResponse(weeklyPlan),
      'GET /users/me/macros': jsonResponse(macroGoals),
    });
    render(<MealPlanPage />);

    expect(
      await screen.findByRole('region', { name: 'Calorías' }),
    ).toHaveTextContent(`${formatNumber(1830)} / ${formatNumber(2000)}`);
  });

  it('muestra el plan aunque no se puedan leer las metas', async () => {
    routeFetch({
      'GET /meal-plan': jsonResponse(weeklyPlan),
      'GET /users/me/macros': jsonResponse({ message: 'Error' }, 500),
    });
    render(<MealPlanPage />);

    expect(
      await screen.findByRole('link', { name: /Receta breakfast 3/ }),
    ).toBeVisible();
    const calories = screen.getByRole('region', { name: 'Calorías' });
    expect(calories).toHaveTextContent(formatNumber(1830));
    expect(calories).not.toHaveTextContent('/');
  });

  describe('sin plan', () => {
    it('invita a generarlo y lo muestra al terminar', async () => {
      const fetchMock = routeFetch({
        'GET /meal-plan': NO_PLAN,
        'GET /users/me/macros': jsonResponse(macroGoals),
        'POST /meal-plan/generate': jsonResponse(weeklyPlan, 201),
      });
      const user = userEvent.setup();
      render(<MealPlanPage />);

      await user.click(
        await screen.findByRole('button', { name: 'Generar plan' }),
      );

      expect(
        await screen.findByRole('link', { name: /Receta breakfast 3/ }),
      ).toBeVisible();
      expect(screen.getByRole('status')).toHaveTextContent(
        'Tu plan de la semana está listo.',
      );
      expect(fetchMock).toHaveBeenCalledWith(
        '/backend/meal-plan/generate',
        expect.objectContaining({ method: 'POST' }),
      );
    });

    it('pide guardar las metas antes de generar', async () => {
      routeFetch({
        'GET /meal-plan': NO_PLAN,
        'GET /users/me/macros': jsonResponse(EMPTY_GOALS),
      });
      render(<MealPlanPage />);

      expect(
        await screen.findByRole('link', { name: 'Configurar mis metas' }),
      ).toHaveAttribute('href', '/perfil');
      expect(screen.queryByRole('button', { name: 'Generar plan' })).toBeNull();
    });

    it('muestra el error de la API al generar y deja reintentar', async () => {
      routeFetch({
        'GET /meal-plan': NO_PLAN,
        'GET /users/me/macros': jsonResponse(macroGoals),
        'POST /meal-plan/generate': jsonResponse(
          { message: 'No hay recetas en el catálogo para armar el plan' },
          400,
        ),
      });
      const user = userEvent.setup();
      render(<MealPlanPage />);

      await user.click(
        await screen.findByRole('button', { name: 'Generar plan' }),
      );

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'No hay recetas en el catálogo',
      );
      expect(
        screen.getByRole('button', { name: 'Generar plan' }),
      ).toBeEnabled();
    });
  });

  describe('volver a generar', () => {
    const routes = () =>
      routeFetch({
        'GET /meal-plan': jsonResponse(weeklyPlan),
        'GET /users/me/macros': jsonResponse(macroGoals),
        'POST /meal-plan/generate': jsonResponse(weeklyPlan, 201),
      });

    it('pide confirmación y se puede cancelar sin llamar a la API', async () => {
      const fetchMock = routes();
      const user = userEvent.setup();
      render(<MealPlanPage />);
      await user.click(
        await screen.findByRole('button', { name: 'Volver a generar' }),
      );

      expect(screen.getByRole('alertdialog')).toHaveTextContent(
        '¿Reemplazar tu plan?',
      );
      await user.click(screen.getByRole('button', { name: 'Cancelar' }));

      expect(screen.queryByRole('alertdialog')).toBeNull();
      expect(fetchMock).not.toHaveBeenCalledWith(
        '/backend/meal-plan/generate',
        expect.anything(),
      );
    });

    it('reemplaza el plan al confirmar', async () => {
      routes();
      const user = userEvent.setup();
      render(<MealPlanPage />);
      await user.click(
        await screen.findByRole('button', { name: 'Volver a generar' }),
      );

      await user.click(
        screen.getByRole('button', { name: 'Generar de nuevo' }),
      );

      expect(await screen.findByRole('status')).toHaveTextContent(
        'Tu plan de la semana está listo.',
      );
      expect(screen.queryByRole('alertdialog')).toBeNull();
    });

    it('cierra el cuadro y muestra el error si la API falla', async () => {
      routeFetch({
        'GET /meal-plan': jsonResponse(weeklyPlan),
        'GET /users/me/macros': jsonResponse(macroGoals),
        'POST /meal-plan/generate': jsonResponse(
          { message: 'Sin recetas' },
          400,
        ),
      });
      const user = userEvent.setup();
      render(<MealPlanPage />);
      await user.click(
        await screen.findByRole('button', { name: 'Volver a generar' }),
      );

      await user.click(
        screen.getByRole('button', { name: 'Generar de nuevo' }),
      );

      expect(await screen.findByRole('alert')).toHaveTextContent('Sin recetas');
      expect(screen.queryByRole('alertdialog')).toBeNull();
      expect(
        screen.getByRole('link', { name: /Receta breakfast 3/ }),
      ).toBeVisible();
    });
  });

  describe('lista de compras', () => {
    const routes = () =>
      routeFetch({
        'GET /meal-plan': jsonResponse(weeklyPlan),
        'GET /users/me/macros': jsonResponse(macroGoals),
        'GET /meal-plan/shopping-list': jsonResponse({
          weekStartDate: '2026-11-30',
          items: shoppingItems,
        }),
      });

    it('ofrece las dos pestañas cuando hay plan', async () => {
      routes();
      render(<MealPlanPage />);

      expect(
        await screen.findByRole('tab', { name: 'Mi plan' }),
      ).toHaveAttribute('aria-selected', 'true');
      expect(
        screen.getByRole('tab', { name: 'Lista de compras' }),
      ).toBeVisible();
    });

    it('muestra los ingredientes al abrir la pestaña', async () => {
      routes();
      const user = userEvent.setup();
      render(<MealPlanPage />);

      await user.click(
        await screen.findByRole('tab', { name: 'Lista de compras' }),
      );

      expect(
        await screen.findByRole('checkbox', { name: '500 g de arroz' }),
      ).toBeVisible();
      expect(
        screen.getByRole('tabpanel', { name: 'Lista de compras' }),
      ).toBeVisible();
      expect(
        screen.queryByRole('link', { name: /Receta breakfast/ }),
      ).toBeNull();
    });

    it('vuelve al plan desde la lista', async () => {
      routes();
      const user = userEvent.setup();
      render(<MealPlanPage />);
      await user.click(
        await screen.findByRole('tab', { name: 'Lista de compras' }),
      );
      await screen.findByRole('checkbox', { name: '500 g de arroz' });

      await user.click(screen.getByRole('tab', { name: 'Mi plan' }));

      expect(
        screen.getByRole('link', { name: /Receta breakfast 3/ }),
      ).toBeVisible();
    });

    it('no ofrece pestañas mientras no haya plan', async () => {
      routeFetch({
        'GET /meal-plan': NO_PLAN,
        'GET /users/me/macros': jsonResponse(macroGoals),
      });
      render(<MealPlanPage />);

      await screen.findByRole('button', { name: 'Generar plan' });

      expect(screen.queryByRole('tablist')).toBeNull();
    });
  });

  it('muestra el error al cargar el plan y permite reintentar', async () => {
    let attempts = 0;
    routeFetch({
      'GET /meal-plan': () =>
        attempts++ === 0
          ? jsonResponse({ message: 'Error' }, 500)
          : jsonResponse(weeklyPlan),
      'GET /users/me/macros': jsonResponse(macroGoals),
    });
    const user = userEvent.setup();
    render(<MealPlanPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos conectar con el servidor',
    );
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(
      await screen.findByRole('link', { name: /Receta breakfast 3/ }),
    ).toBeVisible();
  });
});
