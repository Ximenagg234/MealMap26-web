import { expect, test } from '@playwright/test';
import { createUser, signIn } from './support';

// Receta del seed de la API y sus ingredientes
const RECIPE = 'Avena con banano y mantequilla de maní';
const INGREDIENTS = ['Avena', 'Leche', 'Banano', 'Mantequilla de maní'];

test.beforeEach(async ({ page }) => {
  await signIn(page, await createUser());
  await expect(page).toHaveURL('/inicio');
});

test('el usuario busca una receta y ve su detalle', async ({ page }) => {
  await page.goto('/recetas');

  await page.getByLabel('Buscar por nombre').fill('Avena con banano');
  await page.getByRole('button', { name: 'Filtrar' }).click();
  await page.getByRole('link', { name: new RegExp(RECIPE) }).click();

  await expect(page.getByRole('heading', { name: RECIPE })).toBeVisible();
  const lines = page.getByRole('region', { name: 'Ingredientes' });
  for (const name of INGREDIENTS) {
    await expect(lines.getByText(name)).toBeVisible();
  }
  await page.getByRole('link', { name: /Volver a recetas/ }).click();
  await expect(page).toHaveURL('/recetas');
});

test('las recetas se paginan y los filtros sin resultados lo avisan', async ({
  page,
}) => {
  await page.goto('/recetas');
  await expect(page.getByText('Página 1 de', { exact: false })).toBeVisible();

  await page.getByRole('button', { name: 'Página siguiente' }).click();
  await expect(page.getByText('Página 2 de', { exact: false })).toBeVisible();

  await page.getByLabel('Buscar por nombre').fill('receta-que-no-existe');
  await page.getByRole('button', { name: 'Filtrar' }).click();
  await expect(
    page.getByRole('heading', { name: 'No encontramos recetas' }),
  ).toBeVisible();
});

test('con los ingredientes en la nevera aparece la receta para cocinar', async ({
  page,
}) => {
  await page.goto('/nevera');
  await expect(
    page.getByRole('heading', { name: 'Tu nevera está vacía' }),
  ).toBeVisible();

  for (const name of INGREDIENTS) {
    await page
      .getByLabel('Ingrediente', { exact: true })
      .selectOption({ label: name });
    await page.getByRole('button', { name: 'Agregar a la nevera' }).click();
    await expect(
      page.getByText('Ingrediente agregado a tu nevera'),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: `Quitar ${name}` }),
    ).toBeVisible();
  }

  const suggestion = page.getByRole('link', { name: RECIPE });
  await expect(suggestion).toBeVisible();
  await expect(page.getByText('Puedes prepararla ya').first()).toBeVisible();

  await page.getByRole('button', { name: 'Quitar Leche' }).click();
  await expect(page.getByText('Leche salió de tu nevera')).toBeVisible();
  await expect(suggestion).toBeHidden();

  await page
    .getByLabel('Ingredientes que pueden faltar')
    .selectOption({ index: 1 });
  await expect(suggestion).toBeVisible();
  await expect(
    page
      .getByRole('listitem')
      .filter({ has: suggestion })
      .getByText('Te falta: Leche'),
  ).toBeVisible();
});
