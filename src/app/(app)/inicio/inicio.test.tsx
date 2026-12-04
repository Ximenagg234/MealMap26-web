import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useRecipeListStore } from '@/stores/recipe-list-store';
import { macroGoals, makeRecipe, weeklyPlan } from '@/test/fixtures';
import { jsonResponse, routeFetch, signIn } from '@/test/helpers';
import HomePage from './page';

describe('página de inicio', () => {
  it('ofrece atajos por procedencia y una receta con foto', async () => {
    routeFetch({
      'GET /recipes': jsonResponse([
        makeRecipe(1, {
          name: 'Torta (al estilo Ego)',
          imageUrl: 'https://a/b.jpg',
        }),
        makeRecipe(2, { name: 'Arepa' }),
      ]),
    });
    signIn('ADMIN');
    render(<HomePage />);

    expect(
      await screen.findByRole('heading', { name: 'Hoy se te antoja' }),
    ).toBeVisible();
    const shortcut = screen.getByRole('link', { name: 'Ego' });
    shortcut.addEventListener('click', (event) => event.preventDefault());
    await userEvent.click(shortcut);
    expect(useRecipeListStore.getState().origin).toBe('Ego');
  });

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
    const fetchMock = routeFetch({ 'GET /recipes': jsonResponse([]) });
    signIn('ADMIN');
    render(<HomePage />);

    expect(screen.queryByRole('heading', { name: 'Tu día de hoy' })).toBeNull();
    expect(screen.getByRole('link', { name: /Catálogo/ })).toBeVisible();
    expect(String(fetchMock.mock.calls.map(([url]) => url))).not.toContain(
      'meal-plan',
    );
  });
});
