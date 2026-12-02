// Formas de los datos del catálogo tal como las entrega la API

export const UNITS = ['g', 'ml', 'unidad'] as const;
export type Unit = (typeof UNITS)[number];

// Dónde se compra o se guarda un ingrediente; el orden es el de los grupos en pantalla
export const INGREDIENT_TYPES = [
  'FRESH',
  'PROTEIN',
  'DAIRY',
  'PANTRY',
] as const;
export type IngredientType = (typeof INGREDIENT_TYPES)[number];

export const INGREDIENT_TYPE_LABELS: Record<IngredientType, string> = {
  FRESH: 'Frescos',
  PROTEIN: 'Proteínas',
  DAIRY: 'Lácteos y huevos',
  PANTRY: 'Despensa',
};

// Para quién es apta una receta o un ingrediente; la receta toma el valor más restrictivo
export const DIETS = ['VEGAN', 'VEGETARIAN', 'OMNIVORE'] as const;
export type Diet = (typeof DIETS)[number];

export const DIET_LABELS: Record<Diet, string> = {
  VEGAN: 'Vegana',
  VEGETARIAN: 'Vegetariana',
  OMNIVORE: 'Con carne o pescado',
};

export const ALLERGENS = [
  'GLUTEN',
  'LACTOSE',
  'EGG',
  'NUTS',
  'PEANUT',
  'SOY',
  'FISH',
  'SHELLFISH',
  'SESAME',
] as const;
export type Allergen = (typeof ALLERGENS)[number];

export const ALLERGEN_LABELS: Record<Allergen, string> = {
  GLUTEN: 'Gluten',
  LACTOSE: 'Lactosa',
  EGG: 'Huevo',
  NUTS: 'Frutos secos',
  PEANUT: 'Maní',
  SOY: 'Soya',
  FISH: 'Pescado',
  SHELLFISH: 'Mariscos',
  SESAME: 'Ajonjolí',
};

export const ALLERGEN_EMOJI: Record<Allergen, string> = {
  GLUTEN: '🌾',
  LACTOSE: '🥛',
  EGG: '🥚',
  NUTS: '🌰',
  PEANUT: '🥜',
  SOY: '🫘',
  FISH: '🐟',
  SHELLFISH: '🦐',
  SESAME: '🌱',
};

export type Category = { id: string; name: string };

export type Ingredient = {
  id: string;
  name: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  gramsPerUnit: number | null;
  // Peso de una taza (240 ml) en gramos; null si no se mide en tazas
  gramsPerCup: number | null;
  type: IngredientType;
  diet: Diet;
  allergens: Allergen[];
};

// Macros por porción
export type Macros = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type RecipeSummary = Macros & {
  imageUrl?: string | null;
  id: string;
  name: string;
  description: string | null;
  prepTimeMinutes: number;
  servingSize: number;
  category: Category;
  diet: Diet;
  allergens: Allergen[];
};

export type RecipeLine = {
  ingredientId: string;
  name: string;
  quantity: number;
  unit: Unit;
  gramsPerCup: number | null;
};

export type RecipeDetail = RecipeSummary & {
  // Paso a paso, un paso por línea
  instructions: string | null;
  ingredients: RecipeLine[];
};

// Lo que se envía al crear o editar: los macros los calcula el servidor
export type RecipeInput = {
  imageUrl?: string | null;
  name: string;
  description: string | null;
  instructions: string | null;
  prepTimeMinutes: number;
  servingSize: number;
  categoryId: string;
  ingredients: { ingredientId: string; quantity: number; unit: Unit }[];
};

export type FridgeItem = { ingredientId: string; name: string };

export type Suggestion = {
  recipe: Omit<
    RecipeSummary,
    'description' | 'servingSize' | 'diet' | 'allergens'
  >;
  matchedIngredients: number;
  totalIngredients: number;
  missingIngredients: Category[];
  canPrepare: boolean;
};

// Arma "?a=1&b=2" omitiendo los valores vacíos
export function buildQuery(
  params: Record<string, string | number | undefined>,
) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

const number = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });

export function formatNumber(value: number): string {
  return number.format(value);
}
