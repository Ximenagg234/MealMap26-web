import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { macroGoals, weeklyPlan } from '@/test/fixtures';
import { jsonResponse, routeFetch, signIn } from '@/test/helpers';
import HomePage from './page';

describe('página de inicio', () => {
  it('al usuario le muestra su día y los accesos a las secciones', async () => {
    routeFetch({
      'GET /meal-plan': jsonResponse(weeklyPlan),
      'GET /users/me/macros': jsonResponse(macroGoals),
    });
    signIn('USER');
    render(<HomePage />);

    expect(
      await screen.findByRole('heading', { name: 'Tu día de hoy' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: /Recetas/ })).toBeVisible();
    expect(screen.getByRole('link', { name: /Nevera/ })).toBeVisible();
  });

  it('al administrador solo le muestra los accesos, sin pedir ningún plan', () => {
    const fetchMock = routeFetch({});
    signIn('ADMIN');
    render(<HomePage />);

    expect(screen.queryByRole('heading', { name: 'Tu día de hoy' })).toBeNull();
    expect(screen.getByRole('link', { name: /Catálogo/ })).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
