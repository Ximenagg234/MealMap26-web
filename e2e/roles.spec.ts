import { expect, test } from '@playwright/test';
import { ADMIN, createUser, expectHome, signIn } from './support';

const DENIED = 'No tienes acceso a esta sección';

for (const path of ['/inicio', '/nevera', '/admin/usuarios']) {
  test(`sin sesión, ${path} lleva al inicio de sesión`, async ({ page }) => {
    await page.goto(path);

    await expect(page).toHaveURL('/login');
  });
}

test('un usuario no ve ni abre la administración', async ({ page }) => {
  await signIn(page, await createUser());
  await expectHome(page);
  await expect(page.getByRole('link', { name: 'Usuarios' })).toHaveCount(0);

  await page.goto('/admin/usuarios');

  await expect(page.getByText(DENIED)).toBeVisible();
});

test('el administrador ve la gestión y no la nevera', async ({ page }) => {
  await signIn(page, ADMIN);
  await expectHome(page);
  await expect(page.getByRole('link', { name: 'Nevera' })).toHaveCount(0);

  await page.goto('/admin/usuarios');
  await expect(page.getByRole('heading', { name: 'Usuarios' })).toBeVisible();

  await page.goto('/nevera');
  await expect(page.getByText(DENIED)).toBeVisible();
});
