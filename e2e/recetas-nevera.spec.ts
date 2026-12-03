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

test('la nevera se llena tocando tarjetas y sugiere la receta para cocinar', async ({
  page,
}) => {
  await page.goto('/nevera');
  await expect(page.getByText(/Tienes 0 ingredientes/)).toBeVisible();

  // Buscar sin tildes y filtrar por tipo
  await page.getByRole('searchbox').fill('mantequilla de mani');
  await expect(
    page.getByRole('button', {
      name: 'Agregar Mantequilla de maní a la nevera',
    }),
  ).toBeVisible();
  await page.getByRole('searchbox').fill('');
  await page.getByRole('button', { name: 'Lácteos y huevos' }).click();
  // La nevera va por páginas: se busca para tener a la vista lo que se va a tocar
  await expect(page.getByText(/^Página 1 de/)).toBeVisible();
  await page.getByRole('searchbox').fill('leche');
  await expect(
    page.getByRole('button', { name: 'Agregar Leche a la nevera' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Agregar Avena a la nevera' }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Todos' }).click();

  for (const name of INGREDIENTS) {
    await page.getByRole('searchbox').fill(name);
    await page
      .getByRole('button', { name: `Agregar ${name} a la nevera` })
      .click();
    await expect(
      page.getByRole('button', { name: `${name} agregado a la nevera` }),
    ).toBeVisible();
  }
  await expect(page.getByText(/Tienes 4 ingredientes/)).toBeVisible();
  await page.getByRole('searchbox').fill('');

  const suggestion = page.getByRole('link', { name: RECIPE });
  await expect(suggestion).toBeVisible();
  await expect(page.getByText('Puedes prepararla ya').first()).toBeVisible();

  await page.getByRole('button', { name: 'Mi nevera' }).click();
  await expect(
    page.getByRole('button', { name: 'Quitar Avena de la nevera' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Quitar Pasta de la nevera' }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Todos' }).click();

  // Pasado el ✓ de confirmación el botón vuelve a ofrecer quitar
  await page.getByRole('searchbox').fill('leche');
  await page.getByRole('button', { name: 'Quitar Leche de la nevera' }).click();
  await expect(
    page.getByRole('button', { name: 'Agregar Leche a la nevera' }),
  ).toBeVisible();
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
