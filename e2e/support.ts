import { expect, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { generate } from 'otplib';

export const API_URL = process.env.API_URL ?? 'http://localhost:3000';

// Valores de ejemplo del entorno local de la API; en CI se definen en el workflow
export const SEED_KEY =
  process.env.E2E_SEED_KEY ?? 'cambia-esta-llave-del-seed';
export const ADMIN = {
  email: process.env.E2E_ADMIN_EMAIL ?? 'admin@mealmap.com',
  password: process.env.E2E_ADMIN_PASSWORD ?? 'Admin12345!',
};

export const newUser = () => ({
  email: `e2e-${randomUUID()}@example.com`,
  password: 'ClaveDePrueba1',
});

type Credentials = { email: string; password: string };

async function post<T>(path: string, body?: unknown, token?: string) {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${path} respondió ${response.status}`);
  return (await response.json()) as T;
}

async function patch(path: string, body: unknown, token: string) {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${path} respondió ${response.status}`);
}

// Por defecto la cuenta ya respondió la pregunta de restricciones alimentarias; así las pruebas
// entran directo al inicio. Con `answered: false` queda como una cuenta recién creada.
export async function createUser({
  answered = true,
}: { answered?: boolean } = {}): Promise<Credentials> {
  const user = newUser();
  await post('/auth/register', user);
  if (answered) {
    const { accessToken } = await post<{ accessToken: string }>(
      '/auth/login',
      user,
    );
    await patch('/users/me/preferences', {}, accessToken);
  }
  return user;
}

export async function createUserWithTwoFactor() {
  const user = await createUser();
  const { accessToken } = await post<{ accessToken: string }>(
    '/auth/login',
    user,
  );
  const { secret } = await post<{ secret: string }>(
    '/auth/2fa/enable',
    undefined,
    accessToken,
  );
  const code = () => generate({ secret });
  await post('/auth/2fa/verify', { code: await code() }, accessToken);
  return { ...user, code };
}

export async function signIn(page: Page, { email, password }: Credentials) {
  await page.goto('/login');
  await page.getByLabel('Correo').fill(email);
  await page.getByLabel('Contraseña').fill(password);
  await page.getByRole('button', { name: 'Entrar' }).click();
}

export async function expectHome(page: Page) {
  await expect(page).toHaveURL('/inicio');
  await expect(page.getByRole('heading', { name: 'Hola' })).toBeVisible();
}
