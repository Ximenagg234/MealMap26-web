// Metas diarias de macros tal como las entrega y las recibe la API (null = aún sin configurar)
export type MacroGoals = {
  dailyCalories: number | null;
  dailyProtein: number | null;
  dailyCarbs: number | null;
  dailyFat: number | null;
};

export type MacroGoalKey = keyof MacroGoals;

export const EMPTY_GOALS: MacroGoals = {
  dailyCalories: null,
  dailyProtein: null,
  dailyCarbs: null,
  dailyFat: null,
};

type MacroField = {
  key: MacroGoalKey;
  label: string;
  // Mismos límites que valida la API
  min: number;
  max: number;
};

// El orden es el mismo en toda la aplicación: calorías, proteína, carbohidratos y grasas
export const MACRO_FIELDS: MacroField[] = [
  { key: 'dailyCalories', label: 'Calorías (kcal)', min: 500, max: 10000 },
  { key: 'dailyProtein', label: 'Proteína (g)', min: 0, max: 1000 },
  { key: 'dailyCarbs', label: 'Carbohidratos (g)', min: 0, max: 1500 },
  { key: 'dailyFat', label: 'Grasas (g)', min: 0, max: 500 },
];
