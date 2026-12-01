import { expect, test, type Page } from '@playwright/test';
import { ADMIN, createUser, expectHome, signIn } from './support';

async function findUser(page: Page, email: string) {
  await page.goto('/admin/usuarios');
  await page.getByLabel('Buscar usuario').fill(email);
}

test('el administrador cambia el rol de un usuario y este lo ve al volver a entrar', async ({
  page,
}) => {
  const target = await createUser();

  await signIn(page, ADMIN);
  await expectHome(page);
  await findUser(page, target.email);
  await page
    .getByRole('button', { name: `Hacer administrador: ${target.email}` })
    .click();
  await expect(page.getByRole('alertdialog')).toContainText(
    `¿Cambiar el rol de ${target.email}?`,
  );
  await page.getByRole('button', { name: 'Cambiar rol' }).click();
  await expect(page.getByRole('status')).toContainText(
    `${target.email} ahora es administrador. Verá el cambio cuando vuelva a iniciar sesión.`,
  );
  await expect(
    page.getByRole('button', {
      name: `Quitar administrador: ${target.email}`,
    }),
  ).toBeEnabled();

  await page.goto('/perfil');
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page).toHaveURL('/login');

  await signIn(page, target);
  await expectHome(page);
  await expect(
    page
      .getByRole('navigation')
      .getByRole('link', { name: 'Usuarios', exact: true }),
  ).toBeVisible();
  await page.goto('/admin/usuarios');
  await expect(page.getByRole('heading', { name: 'Usuarios' })).toBeVisible();
});

test('el administrador no puede cambiar su propio rol', async ({ page }) => {
  await signIn(page, ADMIN);
  await expectHome(page);

  await findUser(page, ADMIN.email);

  await expect(
    page.getByRole('button', { name: `Quitar administrador: ${ADMIN.email}` }),
  ).toBeDisabled();
  await expect(
    page.getByText('Esta es tu cuenta: no puedes cambiar tu propio rol.'),
  ).toBeVisible();
});
