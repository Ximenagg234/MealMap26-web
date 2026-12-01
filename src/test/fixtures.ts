import type {
  Category,
  Ingredient,
  RecipeDetail,
  RecipeSummary,
  Suggestion,
} from '@/lib/catalog';
import type { MacroGoals } from '@/lib/macros';

export const macroGoals: MacroGoals = {
  dailyCalories: 2000,
  dailyProtein: 150,
  dailyCarbs: 200,
  dailyFat: 67,
};

export const category: Category = { id: 'cat-1', name: 'Alto en proteína' };

export const chicken: Ingredient = {
  id: 'ing-1',
  name: 'Pechuga de pollo',
  caloriesPer100g: 165,
  proteinPer100g: 31,
  carbsPer100g: 0,
  fatPer100g: 3.6,
  gramsPerUnit: null,
};

export const rice: Ingredient = {
  ...chicken,
  id: 'ing-2',
  name: 'Arroz blanco',
  caloriesPer100g: 130,
  gramsPerUnit: 180,
};

export function makeRecipe(
  index: number,
  overrides: Partial<RecipeSummary> = {},
): RecipeSummary {
  return {
    id: `rec-${index}`,
    name: `Receta ${index}`,
    description: null,
    prepTimeMinutes: 30,
    servingSize: 2,
    calories: 685.68,
    protein: 70.29,
    carbs: 70.23,
    fat: 12.77,
    category,
    ...overrides,
  };
}

export const recipeDetail: RecipeDetail = {
  ...makeRecipe(1, {
    name: 'Pollo con arroz',
    description: 'Clásico y sencillo',
  }),
  ingredients: [
    { ingredientId: chicken.id, name: chicken.name, quantity: 400, unit: 'g' },
    { ingredientId: rice.id, name: rice.name, quantity: 2, unit: 'unidad' },
  ],
};

export const suggestions: Suggestion[] = [
  {
    recipe: {
      id: 'rec-1',
      name: 'Pollo con arroz',
      prepTimeMinutes: 30,
      calories: 685.68,
      protein: 70.29,
      carbs: 70.23,
      fat: 12.77,
      category,
    },
    matchedIngredients: 2,
    totalIngredients: 2,
    missingIngredients: [],
    canPrepare: true,
  },
  {
    recipe: {
      id: 'rec-2',
      name: 'Pollo al curry',
      prepTimeMinutes: 25,
      calories: 500,
      protein: 40,
      carbs: 30,
      fat: 10,
      category,
    },
    matchedIngredients: 1,
    totalIngredients: 3,
    missingIngredients: [
      { id: 'ing-9', name: 'Curry' },
      { id: 'ing-10', name: 'Leche de coco' },
    ],
    canPrepare: false,
  },
];
