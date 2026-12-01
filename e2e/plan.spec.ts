import { expect, test, type Page } from '@playwright/test';
import { createUser, expectHome, signIn } from './support';

const GOALS = {
  'Calorías (kcal)': '2000',
  'Proteína (g)': '150',
  'Carbohidratos (g)': '200',
  'Grasas (g)': '67',
};

async function fillGoals(page: Page) {
  for (const [label, value] of Object.entries(GOALS)) {
    await page.getByLabel(label).fill(value);
  }
}

test.beforeEach(async ({ page }) => {
  await signIn(page, await createUser());
  await expectHome(page);
});

test('sin metas, el inicio y el plan envían a configurarlas', async ({
  page,
}) => {
  await expect(
    page.getByRole('heading', { name: 'Tu día de hoy' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Configurar mis metas' }),
  ).toBeVisible();

  await page.goto('/plan');

  await expect(
    page.getByRole('link', { name: 'Configurar mis metas' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Generar plan' })).toHaveCount(
    0,
  );
});

test('guarda las metas, genera el plan y recorre los días y la lista de compras', async ({
  page,
}) => {
  await page.goto('/perfil');

  await page.getByLabel('Calorías (kcal)').fill('100');
  await page.getByRole('button', { name: 'Guardar metas' }).click();
  await expect(page.getByText('Mínimo 500')).toBeVisible();

  await fillGoals(page);
  await page.getByRole('button', { name: 'Guardar metas' }).click();
  await expect(page.getByText('Guardamos tus metas.')).toBeVisible();

  // Las metas vuelven desde la API al recargar
  await page.reload();
  await expect(page.getByLabel('Calorías (kcal)')).toHaveValue('2000');

  await page.goto('/plan');
  await expect(
    page.getByRole('heading', { name: 'Plan semanal' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Generar plan' }).click();
  await expect(
    page.getByText('Tu plan de la semana está listo.'),
  ).toBeVisible();

  const days = page.getByRole('group', { name: 'Día de la semana' });
  await expect(days.getByRole('button')).toHaveCount(7);
  const panel = page.getByRole('tabpanel');
  await expect(panel.getByRole('link')).toHaveCount(4);
  await days.getByRole('button', { name: 'Lunes' }).click();
  await expect(days.getByRole('button', { name: 'Lunes' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(panel.getByText('Desayuno')).toBeVisible();
  await expect(panel.getByRole('link')).toHaveCount(4);

  await page.getByRole('tab', { name: 'Lista de compras' }).click();
  await expect(
    page.getByRole('tabpanel').getByRole('listitem').first(),
  ).toBeVisible();

  // Lo que se marca pasa a "Comprados"
  await page.getByRole('tabpanel').getByRole('checkbox').first().click();
  await expect(page.getByText('Comprados (1)')).toBeVisible();

  // La marca la guarda la API: sigue ahí después de recargar
  await page.reload();
  await page.getByRole('tab', { name: 'Lista de compras' }).click();
  await expect(page.getByText('Comprados (1)')).toBeVisible();

  await page.getByRole('tab', { name: 'Mi plan' }).click();
  await page.getByRole('button', { name: 'Volver a generar' }).click();
  await expect(page.getByRole('alertdialog')).toContainText(
    '¿Reemplazar tu plan?',
  );
  await page.getByRole('button', { name: 'Generar de nuevo' }).click();
  await expect(page.getByRole('alertdialog')).toBeHidden();
  await expect(
    page.getByText('Tu plan de la semana está listo.'),
  ).toBeVisible();

  await page.goto('/inicio');
  await expect(
    page.getByRole('heading', { name: 'Avance de hoy' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Ver el plan completo' }),
  ).toBeVisible();
});
