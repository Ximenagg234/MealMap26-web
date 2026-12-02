import { expect, test } from '@playwright/test';
import { generate } from 'otplib';
import {
  createUser,
  createUserWithTwoFactor,
  expectHome,
  newUser,
  signIn,
} from './support';

test('un visitante crea su cuenta desde la bienvenida', async ({ page }) => {
  const user = newUser();
  await page.goto('/');
  await page.getByRole('link', { name: 'Crear cuenta' }).click();

  await page.getByLabel('Correo').fill(user.email);
  await page.getByLabel('Contraseña', { exact: true }).fill(user.password);
  await page.getByLabel('Repite la contraseña').fill(user.password);
  await page.getByRole('button', { name: 'Crear cuenta' }).click();

  // La primera vez se preguntan las restricciones alimentarias
  await expect(page).toHaveURL('/restricciones');
  await page
    .getByRole('button', { name: 'No tengo ninguna restricción' })
    .click();

  await expectHome(page);
});

test('muestra un error con credenciales incorrectas', async ({ page }) => {
  const user = await createUser();

  await signIn(page, { ...user, password: 'incorrecta123' });

  await expect(page.getByText('Credenciales inválidas')).toBeVisible();
  await expect(page).toHaveURL('/login');
});

test('inicia sesión, la conserva al recargar y la cierra', async ({ page }) => {
  await signIn(page, await createUser());
  await expectHome(page);

  await page.reload();
  await expectHome(page);

  await page.getByRole('link', { name: 'Perfil' }).first().click();
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page).toHaveURL('/login');

  await page.goto('/inicio');
  await expect(page).toHaveURL('/login');
});

test('pide el código a una cuenta con verificación en dos pasos', async ({
  page,
}) => {
  const user = await createUserWithTwoFactor();
  await signIn(page, user);

  await page.getByLabel('Código de verificación').fill(await user.code());
  await page.getByRole('button', { name: 'Entrar' }).click();

  await expectHome(page);
});

test('activa la verificación en dos pasos desde el perfil', async ({
  page,
}) => {
  const user = await createUser();
  await signIn(page, user);
  await expectHome(page);
  await page.getByRole('link', { name: 'Perfil' }).first().click();

  await page.getByRole('button', { name: 'Activar verificación' }).click();
  await expect(page.getByRole('img', { name: /Código QR/ })).toBeVisible();
  const secret = await page.locator('code').innerText();
  await page
    .getByLabel('Código de verificación')
    .fill(await generate({ secret }));
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await expect(
    page.getByText('La verificación en dos pasos está activa.'),
  ).toBeVisible();

  // El siguiente inicio de sesión ya exige el código
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await signIn(page, user);
  await page
    .getByLabel('Código de verificación')
    .fill(await generate({ secret }));
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expectHome(page);
});
