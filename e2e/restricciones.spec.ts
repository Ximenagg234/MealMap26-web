import { expect, test } from '@playwright/test';
import { createUser, expectHome, signIn } from './support';

test('una cuenta nueva elige sus restricciones y la lista de recetas las respeta', async ({
  page,
}) => {
  await signIn(page, await createUser({ answered: false }));

  // Antes de entrar a cualquier pantalla se piden las restricciones
  await expect(page).toHaveURL('/restricciones');
  await page.locator('label', { hasText: 'Vegana' }).click();
  await page.locator('label', { hasText: 'Frutos secos' }).click();
  await page.getByRole('button', { name: 'Guardar y continuar' }).click();
  await expectHome(page);

  // La lista de recetas se abre ya filtrada, con las etiquetas a la vista
  await page.getByRole('link', { name: 'Recetas' }).first().click();
  await page.getByRole('button', { name: /^Filtros/ }).click();
  await expect(page.getByLabel('Dieta')).toHaveValue('VEGAN');
  await expect(
    page.getByRole('checkbox', { name: 'Frutos secos' }),
  ).toBeChecked();
  await page.getByRole('button', { name: 'Cerrar' }).click();
  const cards = page.getByRole('listitem').filter({ hasText: 'kcal' });
  await expect(cards.first()).toBeVisible();
  await expect(page.getByText('Con carne o pescado')).toHaveCount(0);
  await expect(page.getByText(/Contiene:.*Frutos secos/)).toHaveCount(0);

  // Las restricciones quedan en el perfil, donde se pueden cambiar
  await page.getByRole('link', { name: 'Perfil' }).first().click();
  await expect(page.getByRole('radio', { name: /Vegana/ })).toBeChecked();
  await page.locator('label', { hasText: 'Sin restricción' }).click();
  await page.getByRole('button', { name: 'Guardar restricciones' }).click();
  await expect(page.getByText('Guardamos tus restricciones.')).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole('radio', { name: /Sin restricción/ }),
  ).toBeChecked();
});

test('quien ya respondió entra directo al inicio', async ({ page }) => {
  await signIn(page, await createUser());

  await expectHome(page);
});
