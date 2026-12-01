import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { formatNumber } from '@/lib/catalog';
import { EMPTY_GOALS } from '@/lib/macros';
import { jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { macroGoals } from '@/test/fixtures';
import { MacroGoalsCard } from './MacroGoalsCard';

const CALORIES = 'Calorías (kcal)';
const PROTEIN = 'Proteína (g)';
const CARBS = 'Carbohidratos (g)';
const FAT = 'Grasas (g)';

async function fill(
  user: ReturnType<typeof userEvent.setup>,
  label: string,
  value: string,
) {
  const input = await screen.findByLabelText(label);
  await user.clear(input);
  if (value) await user.type(input, value);
}

const save = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'Guardar metas' }));

describe('MacroGoalsCard', () => {
  beforeEach(() => signIn('USER'));

  it('muestra las metas guardadas en el formulario', async () => {
    mockFetch(jsonResponse(macroGoals));
    render(<MacroGoalsCard />);

    expect(await screen.findByLabelText(CALORIES)).toHaveValue('2000');
    expect(screen.getByLabelText(PROTEIN)).toHaveValue('150');
    expect(screen.getByLabelText(CARBS)).toHaveValue('200');
    expect(screen.getByLabelText(FAT)).toHaveValue('67');
  });

  it('deja en blanco las metas que aún no se configuran', async () => {
    mockFetch(jsonResponse({ ...EMPTY_GOALS, dailyProtein: 150 }));
    render(<MacroGoalsCard />);

    expect(await screen.findByLabelText(CALORIES)).toHaveValue('');
    expect(screen.getByLabelText(PROTEIN)).toHaveValue('150');
  });

  it('muestra "Cargando…" mientras pide las metas', () => {
    mockFetch(jsonResponse(macroGoals));
    render(<MacroGoalsCard />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando…');
  });

  it('envía las cuatro metas como números y confirma el guardado', async () => {
    const fetchMock = mockFetch(
      jsonResponse(EMPTY_GOALS),
      jsonResponse({ ...macroGoals, dailyCalories: 2200 }),
    );
    const user = userEvent.setup();
    render(<MacroGoalsCard />);
    await fill(user, CALORIES, '2200');
    await fill(user, PROTEIN, '150');
    await fill(user, CARBS, '200');
    await fill(user, FAT, '67');

    await save(user);

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Guardamos tus metas.',
    );
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({
      dailyCalories: 2200,
      dailyProtein: 150,
      dailyCarbs: 200,
      dailyFat: 67,
    });
  });

  it('pide completar las metas vacías sin enviar nada', async () => {
    const fetchMock = mockFetch(jsonResponse(EMPTY_GOALS));
    const user = userEvent.setup();
    render(<MacroGoalsCard />);
    await screen.findByLabelText(CALORIES);

    await save(user);

    expect(await screen.findAllByText('Escribe un número')).toHaveLength(4);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('valida los límites y los decimales antes de enviar', async () => {
    const fetchMock = mockFetch(jsonResponse(macroGoals));
    const user = userEvent.setup();
    render(<MacroGoalsCard />);
    await fill(user, CALORIES, '100');
    await fill(user, PROTEIN, '1500');
    await fill(user, CARBS, '20.5');

    await save(user);

    expect(await screen.findByText('Mínimo 500')).toBeVisible();
    expect(screen.getByText('Máximo 1000')).toBeVisible();
    expect(screen.getByText('Usa un número entero')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('muestra el error de la API sin perder lo escrito', async () => {
    mockFetch(
      jsonResponse(macroGoals),
      jsonResponse({ message: 'Valor fuera de rango' }, 400),
    );
    const user = userEvent.setup();
    render(<MacroGoalsCard />);
    await fill(user, FAT, '80');

    await save(user);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Valor fuera de rango',
    );
    expect(screen.getByLabelText(FAT)).toHaveValue('80');
    expect(screen.queryByText('Guardamos tus metas.')).toBeNull();
  });

  it('quita la confirmación al volver a editar y fallar', async () => {
    mockFetch(
      jsonResponse(macroGoals),
      jsonResponse(macroGoals),
      jsonResponse({ message: 'Error interno' }, 500),
    );
    const user = userEvent.setup();
    render(<MacroGoalsCard />);
    await screen.findByLabelText(CALORIES);
    await save(user);
    expect(await screen.findByText('Guardamos tus metas.')).toBeVisible();

    await save(user);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos conectar con el servidor',
    );
    expect(screen.queryByText('Guardamos tus metas.')).toBeNull();
  });

  describe('estimación de los macros', () => {
    it('muestra cuántas calorías suman los macros guardados', async () => {
      mockFetch(jsonResponse(macroGoals));
      render(<MacroGoalsCard />);

      expect(
        await screen.findByText(
          `Tus macros suman ≈ ${formatNumber(2003)} kcal`,
        ),
      ).toBeVisible();
      expect(screen.getByText('Proteína 30 %')).toBeVisible();
    });

    it('se actualiza mientras se escribe', async () => {
      mockFetch(jsonResponse(macroGoals));
      const user = userEvent.setup();
      render(<MacroGoalsCard />);
      await fill(user, PROTEIN, '100');

      expect(
        screen.getByText(`Tus macros suman ≈ ${formatNumber(1803)} kcal`),
      ).toBeVisible();
    });

    it('avisa si los macros se alejan de las calorías escritas', async () => {
      mockFetch(jsonResponse(macroGoals));
      const user = userEvent.setup();
      render(<MacroGoalsCard />);
      expect(await screen.findByText(/Tus macros suman/)).toBeVisible();
      expect(screen.queryByText(/Queda lejos/)).toBeNull();

      await fill(user, CALORIES, '3000');

      expect(screen.getByText(/Queda lejos/)).toBeVisible();
    });

    it('no aparece mientras falte un valor o alguno no sea válido', async () => {
      mockFetch(jsonResponse(EMPTY_GOALS));
      const user = userEvent.setup();
      render(<MacroGoalsCard />);
      await fill(user, CALORIES, '2000');
      await fill(user, PROTEIN, '150');
      await fill(user, CARBS, '200');

      expect(screen.queryByText(/Tus macros suman/)).toBeNull();

      await fill(user, FAT, 'mucha');
      expect(screen.queryByText(/Tus macros suman/)).toBeNull();

      await fill(user, FAT, '67');
      expect(screen.getByText(/Tus macros suman/)).toBeVisible();
    });
  });

  it('muestra el error al cargar y permite reintentar', async () => {
    mockFetch(
      jsonResponse({ message: 'Error interno' }, 500),
      jsonResponse(macroGoals),
    );
    const user = userEvent.setup();
    render(<MacroGoalsCard />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos conectar con el servidor',
    );
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByLabelText(CALORIES)).toHaveValue('2000');
  });
});
