import type {
  Category,
  Ingredient,
  RecipeDetail,
  RecipeSummary,
  Suggestion,
} from '@/lib/catalog';
import type { MacroGoals } from '@/lib/macros';
import type { MealType, ShoppingItem, WeeklyPlan } from '@/lib/meal-plan';
import type { UserAccount } from '@/lib/users';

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
  gramsPerCup: null,
  type: 'PROTEIN',
  diet: 'OMNIVORE',
  allergens: [],
};

export const rice: Ingredient = {
  ...chicken,
  id: 'ing-2',
  name: 'Arroz blanco',
  caloriesPer100g: 130,
  gramsPerUnit: 180,
  type: 'PANTRY',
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
    diet: 'OMNIVORE',
    allergens: [],
    ...overrides,
  };
}

export const recipeDetail: RecipeDetail = {
  ...makeRecipe(1, {
    name: 'Pollo con arroz',
    description: 'Clásico y sencillo',
  }),
  instructions: '1. Sellar el pollo.\n2. Cocinar con el arroz.',
  ingredients: [
    {
      ingredientId: chicken.id,
      name: chicken.name,
      quantity: 400,
      unit: 'g',
      gramsPerCup: null,
    },
    {
      ingredientId: rice.id,
      name: rice.name,
      quantity: 2,
      unit: 'unidad',
      gramsPerCup: 190,
    },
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

const MEAL_TYPES: MealType[] = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];

// Siete días con cuatro comidas cada uno; el nombre de las recetas y el total cambian por día
export const weeklyPlan: WeeklyPlan = {
  id: 'plan-1',
  weekStartDate: '2026-11-30',
  days: Array.from({ length: 7 }, (_, index) => {
    const dayOfWeek = index + 1;
    return {
      dayOfWeek,
      meals: MEAL_TYPES.map((mealType) => ({
        mealType,
        recipe: {
          id: `rec-${mealType.toLowerCase()}-${dayOfWeek}`,
          name: `Receta ${mealType.toLowerCase()} ${dayOfWeek}`,
          prepTimeMinutes: 15,
          calories: 450,
          protein: 35,
          carbs: 50,
          fat: 15,
        },
      })),
      totals: {
        calories: 1800 + dayOfWeek * 10,
        protein: 140,
        carbs: 190,
        fat: 60,
      },
    };
  }),
};

export const shoppingItems: ShoppingItem[] = [
  {
    ingredientId: 'ing-2',
    name: 'Arroz',
    quantity: 500,
    unit: 'g',
    label: '500 g de arroz',
    type: 'PANTRY',
    bought: false,
  },
  {
    ingredientId: 'ing-1',
    name: 'Pechuga de pollo',
    quantity: 1054,
    unit: 'g',
    label: '1,06 kg de pechuga de pollo',
    type: 'PROTEIN',
    bought: false,
  },
];

export const makeUser = (
  n: number,
  overrides: Partial<UserAccount> = {},
): UserAccount => ({
  id: `user-${n}`,
  email: `persona${n}@example.com`,
  role: 'USER',
  twoFAEnabled: false,
  createdAt: '2026-10-01T12:00:00.000Z',
  ...overrides,
});

// La primera cuenta (user-1) es la de la sesión que abre signIn en las pruebas
export const users: UserAccount[] = [
  makeUser(1, { role: 'ADMIN', twoFAEnabled: true }),
  makeUser(2),
  makeUser(3),
];
