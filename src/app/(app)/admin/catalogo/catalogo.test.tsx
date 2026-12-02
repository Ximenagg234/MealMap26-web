import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  category,
  chicken,
  makeRecipe,
  recipeDetail,
  rice,
} from '@/test/fixtures';
import { jsonResponse, routeFetch, signIn } from '@/test/helpers';
import CatalogAdminPage from './page';

const lists = {
  'GET /categories': jsonResponse([category, { id: 'cat-2', name: 'Vegano' }]),
  'GET /ingredients': jsonResponse([chicken, rice]),
  'GET /recipes': jsonResponse([makeRecipe(1)]),
};

const body = (fetchMock: ReturnType<typeof routeFetch>, method: string) => {
  const call = fetchMock.mock.calls.find(([, init]) => init?.method === method);
  return JSON.parse(String(call?.[1]?.body));
};

const requests = (fetchMock: ReturnType<typeof routeFetch>, method: string) =>
  fetchMock.mock.calls.filter(([, init]) => init?.method === method).length;

async function openTab(name: string) {
  await userEvent.click(screen.getByRole('tab', { name }));
}

describe('catálogo: pestañas', () => {
  beforeEach(() => signIn('ADMIN'));

  it('abre en categorías y cambia de sección', async () => {
    routeFetch(lists);
    render(<CatalogAdminPage />);

    expect(screen.getByRole('tab', { name: 'Categorías' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(await screen.findByText('Vegano')).toBeVisible();

    await openTab('Ingredientes');
    expect(await screen.findByText(chicken.name)).toBeVisible();
    expect(screen.getAllByText('165 kcal por 100 g')).toHaveLength(1);
    expect(screen.getByText('130 kcal por 100 g')).toBeVisible();

    await openTab('Recetas');
    expect(await screen.findByText('Receta 1')).toBeVisible();
    expect(screen.getByText('Alto en proteína · 30 min')).toBeVisible();
  });
});

describe('catálogo: categorías', () => {
  beforeEach(() => signIn('ADMIN'));

  it('busca por nombre y avisa si nada coincide', async () => {
    routeFetch(lists);
    const user = userEvent.setup();
    render(<CatalogAdminPage />);
    await screen.findByText('Vegano');

    await user.type(screen.getByLabelText('Buscar categoría'), 'veg');
    expect(screen.queryByText(category.name)).toBeNull();
    expect(screen.getByText('Vegano')).toBeVisible();

    await user.clear(screen.getByLabelText('Buscar categoría'));
    await user.type(screen.getByLabelText('Buscar categoría'), 'zzz');
    expect(screen.getByText('Ninguna coincide con la búsqueda.')).toBeVisible();
  });

  it('muestra el estado vacío', async () => {
    routeFetch({ ...lists, 'GET /categories': jsonResponse([]) });
    render(<CatalogAdminPage />);

    expect(
      await screen.findByRole('heading', { name: 'No hay categorías' }),
    ).toBeVisible();
    expect(screen.getByText('Crea la primera.')).toBeVisible();
  });

  it('permite reintentar si la lista no carga', async () => {
    let attempts = 0;
    routeFetch({
      ...lists,
      'GET /categories': () =>
        ++attempts === 1
          ? jsonResponse({ message: 'Servicio caído' }, 400)
          : jsonResponse([category]),
    });
    render(<CatalogAdminPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Servicio caído',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText(category.name)).toBeVisible();
  });

  it('pagina las categorías', async () => {
    routeFetch({
      ...lists,
      'GET /categories': jsonResponse(
        Array.from({ length: 8 }, (_, i) => ({
          id: `c${i}`,
          name: `Cat ${i}`,
        })),
      ),
    });
    render(<CatalogAdminPage />);
    await screen.findByText('Cat 0');
    expect(screen.queryByText('Cat 7')).toBeNull();

    await userEvent.click(
      screen.getByRole('button', { name: 'Página siguiente' }),
    );

    expect(screen.getByText('Cat 7')).toBeVisible();
  });

  it('crea una categoría', async () => {
    const fetchMock = routeFetch({
      ...lists,
      'POST /categories': jsonResponse({ id: 'n', name: 'Nueva' }, 201),
    });
    const user = userEvent.setup();
    render(<CatalogAdminPage />);
    await screen.findByText('Vegano');

    await user.click(screen.getByRole('button', { name: 'Nueva categoría' }));
    await user.type(screen.getByLabelText('Nombre'), '  Postres  ');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('La categoría se creó')).toBeVisible();
    expect(body(fetchMock, 'POST')).toEqual({ name: 'Postres' });
  });

  it('valida el nombre antes de enviar', async () => {
    const fetchMock = routeFetch(lists);
    const user = userEvent.setup();
    render(<CatalogAdminPage />);
    await screen.findByText('Vegano');

    await user.click(screen.getByRole('button', { name: 'Nueva categoría' }));
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('Usa al menos 2 caracteres')).toBeVisible();
    expect(requests(fetchMock, 'POST')).toBe(0);
  });

  it('muestra el error de la API sin cerrar el formulario', async () => {
    routeFetch({
      ...lists,
      'POST /categories': jsonResponse(
        { message: 'Ya existe una categoría con ese nombre' },
        409,
      ),
    });
    const user = userEvent.setup();
    render(<CatalogAdminPage />);
    await screen.findByText('Vegano');

    await user.click(screen.getByRole('button', { name: 'Nueva categoría' }));
    await user.type(screen.getByLabelText('Nombre'), 'Vegano');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ya existe una categoría con ese nombre',
    );
    expect(screen.getByLabelText('Nombre')).toBeVisible();
  });

  it('edita una categoría y permite cancelar', async () => {
    const fetchMock = routeFetch({
      ...lists,
      'PATCH /categories/cat-2': jsonResponse({ id: 'cat-2', name: 'Veg' }),
    });
    const user = userEvent.setup();
    render(<CatalogAdminPage />);
    await screen.findByText('Vegano');

    await user.click(screen.getByRole('button', { name: 'Editar Vegano' }));
    expect(screen.getByLabelText('Nombre')).toHaveValue('Vegano');
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.getByText('Vegano')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Editar Vegano' }));
    await user.clear(screen.getByLabelText('Nombre'));
    await user.type(screen.getByLabelText('Nombre'), 'Veg');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('La categoría se actualizó')).toBeVisible();
    expect(body(fetchMock, 'PATCH')).toEqual({ name: 'Veg' });
  });

  it('elimina una categoría después de confirmar', async () => {
    const fetchMock = routeFetch({
      ...lists,
      'DELETE /categories/cat-2': jsonResponse(null, 204),
    });
    const user = userEvent.setup();
    render(<CatalogAdminPage />);
    await screen.findByText('Vegano');

    await user.click(screen.getByRole('button', { name: 'Eliminar Vegano' }));
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(requests(fetchMock, 'DELETE')).toBe(0);

    await user.click(screen.getByRole('button', { name: 'Eliminar Vegano' }));
    expect(screen.getByRole('alertdialog')).toHaveTextContent(
      '¿Eliminar Vegano?',
    );
    await user.click(screen.getByRole('button', { name: 'Eliminar' }));

    expect(await screen.findByText('La categoría se eliminó')).toBeVisible();
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('muestra por qué no se pudo eliminar', async () => {
    routeFetch({
      ...lists,
      'DELETE /categories/cat-2': jsonResponse(
        { message: 'La categoría está en uso' },
        409,
      ),
    });
    const user = userEvent.setup();
    render(<CatalogAdminPage />);
    await screen.findByText('Vegano');

    await user.click(screen.getByRole('button', { name: 'Eliminar Vegano' }));
    await user.click(screen.getByRole('button', { name: 'Eliminar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La categoría está en uso',
    );
  });
});

describe('catálogo: ingredientes', () => {
  beforeEach(() => signIn('ADMIN'));

  async function openIngredients() {
    render(<CatalogAdminPage />);
    await openTab('Ingredientes');
    await screen.findByText(chicken.name);
  }

  it('muestra el estado vacío', async () => {
    routeFetch({ ...lists, 'GET /ingredients': jsonResponse([]) });
    render(<CatalogAdminPage />);

    await openTab('Ingredientes');

    expect(await screen.findByText('Crea el primero.')).toBeVisible();
  });

  it('crea un ingrediente sin peso por unidad', async () => {
    const fetchMock = routeFetch({
      ...lists,
      'POST /ingredients': jsonResponse({ ...chicken, id: 'n' }, 201),
    });
    const user = userEvent.setup();
    await openIngredients();

    await user.click(screen.getByRole('button', { name: 'Nuevo ingrediente' }));
    await user.type(screen.getByLabelText('Nombre'), 'Quinua');
    expect(screen.getByLabelText('Tipo')).toHaveValue('PANTRY');
    await user.selectOptions(screen.getByLabelText('Tipo'), 'Frescos');
    await user.type(screen.getByLabelText('Calorías por 100 g (kcal)'), '368');
    await user.type(screen.getByLabelText('Proteína por 100 g (g)'), '14.1');
    await user.type(
      screen.getByLabelText('Carbohidratos por 100 g (g)'),
      '64.2',
    );
    await user.type(screen.getByLabelText('Grasas por 100 g (g)'), '6.1');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('El ingrediente se creó')).toBeVisible();
    expect(body(fetchMock, 'POST')).toEqual({
      name: 'Quinua',
      caloriesPer100g: 368,
      proteinPer100g: 14.1,
      carbsPer100g: 64.2,
      fatPer100g: 6.1,
      gramsPerUnit: null,
      gramsPerCup: null,
      type: 'FRESH',
      diet: 'OMNIVORE',
      allergens: [],
    });
  });

  it('envía el peso de una taza del ingrediente', async () => {
    const fetchMock = routeFetch({
      ...lists,
      'POST /ingredients': jsonResponse({ ...chicken, id: 'n' }, 201),
    });
    const user = userEvent.setup();
    await openIngredients();

    await user.click(screen.getByRole('button', { name: 'Nuevo ingrediente' }));
    await user.type(screen.getByLabelText('Nombre'), 'Harina de coco');
    await user.type(screen.getByLabelText('Calorías por 100 g (kcal)'), '350');
    await user.type(screen.getByLabelText('Proteína por 100 g (g)'), '18');
    await user.type(screen.getByLabelText('Carbohidratos por 100 g (g)'), '60');
    await user.type(screen.getByLabelText('Grasas por 100 g (g)'), '9');
    await user.type(
      screen.getByLabelText('Peso de una taza de 240 ml (g), opcional'),
      '112',
    );
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('El ingrediente se creó')).toBeVisible();
    expect(body(fetchMock, 'POST')).toMatchObject({ gramsPerCup: 112 });
  });

  it('rechaza un peso por taza fuera de rango', async () => {
    const fetchMock = routeFetch(lists);
    const user = userEvent.setup();
    await openIngredients();

    await user.click(screen.getByRole('button', { name: 'Nuevo ingrediente' }));
    await user.type(
      screen.getByLabelText('Peso de una taza de 240 ml (g), opcional'),
      '900',
    );
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('Máximo 600')).toBeVisible();
    expect(
      fetchMock.mock.calls.some(([, init]) => init?.method === 'POST'),
    ).toBe(false);
  });

  it('envía la dieta y los alérgenos del ingrediente', async () => {
    const fetchMock = routeFetch({
      ...lists,
      'POST /ingredients': jsonResponse({ ...chicken, id: 'n' }, 201),
    });
    const user = userEvent.setup();
    await openIngredients();

    await user.click(screen.getByRole('button', { name: 'Nuevo ingrediente' }));
    await user.type(screen.getByLabelText('Nombre'), 'Tempeh');
    await user.selectOptions(screen.getByLabelText('Dieta'), 'Vegana');
    await user.click(screen.getByRole('checkbox', { name: 'Soya' }));
    await user.type(screen.getByLabelText('Calorías por 100 g (kcal)'), '192');
    await user.type(screen.getByLabelText('Proteína por 100 g (g)'), '20');
    await user.type(
      screen.getByLabelText('Carbohidratos por 100 g (g)'),
      '7.6',
    );
    await user.type(screen.getByLabelText('Grasas por 100 g (g)'), '11');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('El ingrediente se creó')).toBeVisible();
    expect(body(fetchMock, 'POST')).toMatchObject({
      diet: 'VEGAN',
      allergens: ['SOY'],
    });
  });

  it('valida los campos numéricos', async () => {
    const fetchMock = routeFetch(lists);
    const user = userEvent.setup();
    await openIngredients();

    await user.click(screen.getByRole('button', { name: 'Nuevo ingrediente' }));
    await user.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findAllByText('Escribe un número')).toHaveLength(4);

    await user.type(screen.getByLabelText('Nombre'), 'X');
    await user.type(screen.getByLabelText('Calorías por 100 g (kcal)'), '901');
    await user.type(screen.getByLabelText('Proteína por 100 g (g)'), '-1');
    await user.type(
      screen.getByLabelText('Peso de una unidad (g), opcional'),
      '0',
    );
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('Máximo 900')).toBeVisible();
    expect(screen.getByText('No puede ser negativo')).toBeVisible();
    expect(screen.getByText('Usa al menos 2 caracteres')).toBeVisible();
    expect(screen.getByText('Debe ser mayor que 0')).toBeVisible();
    expect(requests(fetchMock, 'POST')).toBe(0);
  });

  it('edita un ingrediente con peso por unidad', async () => {
    const fetchMock = routeFetch({
      ...lists,
      'PATCH /ingredients/ing-2': jsonResponse(rice),
    });
    const user = userEvent.setup();
    await openIngredients();

    await user.click(
      screen.getByRole('button', { name: `Editar ${rice.name}` }),
    );
    expect(
      screen.getByLabelText('Peso de una unidad (g), opcional'),
    ).toHaveValue(180);
    expect(screen.getByLabelText('Tipo')).toHaveValue('PANTRY');
    await user.selectOptions(screen.getByLabelText('Tipo'), 'Lácteos y huevos');
    await user.clear(screen.getByLabelText('Calorías por 100 g (kcal)'));
    await user.type(screen.getByLabelText('Calorías por 100 g (kcal)'), '131');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(
      await screen.findByText('El ingrediente se actualizó'),
    ).toBeVisible();
    expect(body(fetchMock, 'PATCH')).toMatchObject({
      caloriesPer100g: 131,
      gramsPerUnit: 180,
      type: 'DAIRY',
    });
  });
});

describe('catálogo: recetas', () => {
  beforeEach(() => signIn('ADMIN'));

  async function openRecipes() {
    render(<CatalogAdminPage />);
    await openTab('Recetas');
    await screen.findByText('Receta 1');
  }

  it('valida el formulario y los ingredientes repetidos', async () => {
    const fetchMock = routeFetch(lists);
    const user = userEvent.setup();
    await openRecipes();

    await user.click(screen.getByRole('button', { name: 'Nueva receta' }));
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() =>
      expect(screen.getByLabelText('Categoría')).toHaveAccessibleDescription(
        'Elige una categoría',
      ),
    );
    expect(screen.getByLabelText('Ingrediente 1')).toHaveAccessibleDescription(
      'Elige un ingrediente',
    );
    expect(screen.getAllByText('Escribe un número')).toHaveLength(2);

    await user.click(
      screen.getByRole('button', { name: 'Agregar ingrediente' }),
    );
    await user.selectOptions(
      screen.getByLabelText('Ingrediente 1'),
      chicken.id,
    );
    await user.selectOptions(
      screen.getByLabelText('Ingrediente 2'),
      chicken.id,
    );
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(
      await screen.findByText('Un ingrediente no puede repetirse'),
    ).toBeVisible();
    expect(requests(fetchMock, 'POST')).toBe(0);
  });

  it('crea una receta con varios ingredientes', async () => {
    const fetchMock = routeFetch({
      ...lists,
      'POST /recipes': jsonResponse(recipeDetail, 201),
    });
    const user = userEvent.setup();
    await openRecipes();
    await user.click(screen.getByRole('button', { name: 'Nueva receta' }));
    await screen.findByRole('option', { name: rice.name });

    await user.type(screen.getByLabelText('Nombre'), 'Bowl de pollo');
    await user.selectOptions(screen.getByLabelText('Categoría'), category.id);
    await user.type(screen.getByLabelText('Tiempo de preparación (min)'), '25');
    await user.type(screen.getByLabelText('Porciones que rinde'), '2');
    await user.selectOptions(
      screen.getByLabelText('Ingrediente 1'),
      chicken.id,
    );
    await user.clear(screen.getByLabelText('Cantidad 1'));
    await user.type(screen.getByLabelText('Cantidad 1'), '400');
    await user.click(
      screen.getByRole('button', { name: 'Agregar ingrediente' }),
    );
    await user.selectOptions(screen.getByLabelText('Ingrediente 2'), rice.id);
    await user.selectOptions(screen.getByLabelText('Unidad 2'), 'unidad');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('La receta se creó')).toBeVisible();
    expect(body(fetchMock, 'POST')).toEqual({
      name: 'Bowl de pollo',
      imageUrl: null,
      description: null,
      instructions: null,
      prepTimeMinutes: 25,
      servingSize: 2,
      categoryId: category.id,
      ingredients: [
        { ingredientId: chicken.id, quantity: 400, unit: 'g' },
        { ingredientId: rice.id, quantity: 100, unit: 'unidad' },
      ],
    });
  });

  it('permite quitar una línea de ingrediente', async () => {
    routeFetch(lists);
    const user = userEvent.setup();
    await openRecipes();
    await user.click(screen.getByRole('button', { name: 'Nueva receta' }));
    expect(
      screen.queryByRole('button', { name: /Quitar ingrediente/ }),
    ).toBeNull();

    await user.click(
      screen.getByRole('button', { name: 'Agregar ingrediente' }),
    );
    await user.click(
      screen.getByRole('button', { name: 'Quitar ingrediente 2' }),
    );

    expect(screen.queryByLabelText('Ingrediente 2')).toBeNull();
  });

  it('al editar carga los ingredientes de la receta', async () => {
    const fetchMock = routeFetch({
      ...lists,
      'GET /recipes/rec-1': jsonResponse(recipeDetail),
      'PATCH /recipes/rec-1': jsonResponse(recipeDetail),
    });
    const user = userEvent.setup();
    await openRecipes();

    await user.click(screen.getByRole('button', { name: 'Editar Receta 1' }));

    await waitFor(() =>
      expect(screen.getByLabelText('Cantidad 1')).toHaveValue(400),
    );
    expect(screen.getByLabelText('Cantidad 2')).toHaveValue(2);
    expect(screen.getByLabelText('Unidad 2')).toHaveValue('unidad');
    expect(screen.getByLabelText('Nombre')).toHaveValue('Receta 1');

    await user.type(screen.getByLabelText('Descripción, opcional'), ' Rica');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('La receta se actualizó')).toBeVisible();
    expect(body(fetchMock, 'PATCH')).toMatchObject({
      name: 'Receta 1',
      description: 'Rica',
      instructions: recipeDetail.instructions,
      categoryId: category.id,
    });
  });

  it('al editar una receta sin pasos deja el campo vacío', async () => {
    routeFetch({
      ...lists,
      'GET /recipes/rec-1': jsonResponse({
        ...recipeDetail,
        instructions: null,
      }),
    });
    const user = userEvent.setup();
    await openRecipes();

    await user.click(screen.getByRole('button', { name: 'Editar Receta 1' }));

    await waitFor(() =>
      expect(screen.getByLabelText('Cantidad 1')).toHaveValue(400),
    );
    expect(screen.getByLabelText(/Paso a paso/)).toHaveValue('');
  });

  it('no deja guardar un paso a paso demasiado largo', async () => {
    routeFetch({
      ...lists,
      'GET /recipes/rec-1': jsonResponse(recipeDetail),
    });
    const user = userEvent.setup();
    await openRecipes();
    await user.click(screen.getByRole('button', { name: 'Editar Receta 1' }));
    await waitFor(() =>
      expect(screen.getByLabelText('Cantidad 1')).toHaveValue(400),
    );

    fireEvent.change(screen.getByLabelText(/Paso a paso/), {
      target: { value: 'x'.repeat(8001) },
    });
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('Usa máximo 8000 caracteres')).toBeVisible();
  });

  it('avisa si no se pudieron cargar los ingredientes de la receta', async () => {
    routeFetch({
      ...lists,
      'GET /recipes/rec-1': jsonResponse(
        { message: 'Receta no encontrada' },
        404,
      ),
    });
    const user = userEvent.setup();
    await openRecipes();

    await user.click(screen.getByRole('button', { name: 'Editar Receta 1' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Receta no encontrada',
    );
  });
});
