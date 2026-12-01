import type { Macros } from './catalog';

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
  // El macro del plan con el que se compara la meta
  macro: keyof Macros;
  name: string;
  unit: string;
  label: string;
  // Mismos límites que valida la API
  min: number;
  max: number;
};

const field = (
  key: MacroGoalKey,
  macro: keyof Macros,
  name: string,
  unit: string,
  min: number,
  max: number,
): MacroField => ({
  key,
  macro,
  name,
  unit,
  label: `${name} (${unit})`,
  min,
  max,
});

// El orden es el mismo en toda la aplicación: calorías, proteína, carbohidratos y grasas
export const MACRO_FIELDS: MacroField[] = [
  field('dailyCalories', 'calories', 'Calorías', 'kcal', 500, 10000),
  field('dailyProtein', 'protein', 'Proteína', 'g', 0, 1000),
  field('dailyCarbs', 'carbs', 'Carbohidratos', 'g', 0, 1500),
  field('dailyFat', 'fat', 'Grasas', 'g', 0, 500),
];

// Avance frente a la meta, de 0 en adelante; null si no hay meta y 0 si la meta es 0 (no se puede dividir)
export function goalProgress(
  value: number,
  goal: number | null,
): number | null {
  if (goal === null) return null;
  return goal === 0 ? 0 : value / goal;
}

// Sin las cuatro metas la API no arma el plan semanal
export function hasAllGoals(
  goals: MacroGoals,
): goals is { [K in MacroGoalKey]: number } {
  return MACRO_FIELDS.every(({ key }) => goals[key] !== null);
}
