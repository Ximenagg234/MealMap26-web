import { expect, test, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { ADMIN, expectHome, signIn } from './support';

// Nombres únicos para que las ejecuciones en paralelo no choquen
const unique = (prefix: string) => `${prefix} ${randomUUID().slice(0, 8)}`;

test.beforeEach(async ({ page }) => {
  await signIn(page, ADMIN);
  await expectHome(page);
});

async function search(page: Page, label: string, text: string) {
  await page.getByLabel(label).fill(text);
}

async function remove(page: Page, name: string, notice: string) {
  await page.getByRole('button', { name: `Eliminar ${name}` }).click();
  await page.getByRole('button', { name: 'Eliminar', exact: true }).click();
  await expect(page.getByText(notice)).toBeVisible();
}

test('el administrador crea, edita y elimina una categoría', async ({
  page,
}) => {
  const name = unique('Categoría E2E');
  const renamed = `${name} editada`;
  await page.goto('/admin/catalogo');

  await page.getByRole('button', { name: 'Nueva categoría' }).click();
  await page.getByLabel('Nombre').fill('x');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Usa al menos 2 caracteres')).toBeVisible();

  await page.getByLabel('Nombre').fill(name);
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('La categoría se creó')).toBeVisible();

  await search(page, 'Buscar categoría', name);
  await page.getByRole('button', { name: `Editar ${name}` }).click();
  await page.getByLabel('Nombre').fill(renamed);
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('La categoría se actualizó')).toBeVisible();

  await search(page, 'Buscar categoría', renamed);
  await remove(page, renamed, 'La categoría se eliminó');
});

test('una categoría repetida muestra el error de la API', async ({ page }) => {
  await page.goto('/admin/catalogo');

  await page.getByRole('button', { name: 'Nueva categoría' }).click();
  await page.getByLabel('Nombre').fill('Desayuno');
  await page.getByRole('button', { name: 'Guardar' }).click();

  await expect(page.locator('form').getByRole('alert')).toBeVisible();
  await expect(page.getByLabel('Nombre')).toBeVisible();
});

test('el administrador crea un ingrediente y una receta con él', async ({
  page,
}) => {
  const ingredient = unique('Ingrediente E2E');
  const recipe = unique('Receta E2E');
  await page.goto('/admin/catalogo');

  await page.getByRole('tab', { name: 'Ingredientes' }).click();
  await page.getByRole('button', { name: 'Nuevo ingrediente' }).click();
  await page.getByLabel('Nombre').fill(ingredient);
  await page.getByLabel('Tipo').selectOption({ label: 'Frescos' });
  await page.getByLabel('Calorías por 100 g (kcal)').fill('200');
  await page.getByLabel('Proteína por 100 g (g)').fill('10');
  await page.getByLabel('Carbohidratos por 100 g (g)').fill('20');
  await page.getByLabel('Grasas por 100 g (g)').fill('5');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('El ingrediente se creó')).toBeVisible();

  await page.getByRole('tab', { name: 'Recetas' }).click();
  await page.getByRole('button', { name: 'Nueva receta' }).click();
  await page.getByLabel('Nombre').fill(recipe);
  await page.getByLabel('Categoría').selectOption({ label: 'Desayuno' });
  await page.getByLabel('Tiempo de preparación (min)').fill('15');
  await page.getByLabel('Porciones que rinde').fill('2');
  await page.getByLabel('Ingrediente 1').selectOption({ label: ingredient });
  await page.getByLabel('Cantidad 1').fill('300');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('La receta se creó')).toBeVisible();

  await page.goto('/recetas');
  await page.getByLabel('Buscar por nombre').fill(recipe);
  await page.getByRole('button', { name: 'Filtrar' }).click();
  await page.getByRole('link', { name: new RegExp(recipe) }).click();
  await expect(page.getByRole('heading', { name: recipe })).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Ingredientes' }).getByText(ingredient),
  ).toBeVisible();

  await page.goto('/admin/catalogo');
  await page.getByRole('tab', { name: 'Recetas' }).click();
  await search(page, 'Buscar receta', recipe);
  await remove(page, recipe, 'La receta se eliminó');

  await page.getByRole('tab', { name: 'Ingredientes' }).click();
  await search(page, 'Buscar ingrediente', ingredient);
  await remove(page, ingredient, 'El ingrediente se eliminó');
});
