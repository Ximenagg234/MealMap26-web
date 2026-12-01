import type { Macros } from './catalog';

// Formas del plan semanal tal como las entrega la API

export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';

export type PlanRecipe = Macros & {
  id: string;
  name: string;
  prepTimeMinutes: number;
};

export type PlanMeal = { mealType: MealType; recipe: PlanRecipe };

// dayOfWeek: 1 = lunes ... 7 = domingo
export type PlanDay = { dayOfWeek: number; meals: PlanMeal[]; totals: Macros };

export type WeeklyPlan = {
  id: string;
  weekStartDate: string;
  days: PlanDay[];
};

export const MEAL_LABELS: Record<MealType, string> = {
  BREAKFAST: 'Desayuno',
  LUNCH: 'Almuerzo',
  DINNER: 'Cena',
  SNACK: 'Snack',
};

export const DAY_NAMES = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

// La API cuenta de 1 (lunes) a 7 (domingo); Date cuenta de 0 (domingo) a 6
export function todayDayOfWeek(date: Date = new Date()): number {
  return date.getDay() === 0 ? 7 : date.getDay();
}

const weekFormat = new Intl.DateTimeFormat('es-CO', {
  day: 'numeric',
  month: 'long',
});

// "2026-11-30" -> "30 de noviembre". Se usa el mediodía para que la zona horaria no cambie el día
export function formatWeek(weekStartDate: string): string {
  return weekFormat.format(new Date(`${weekStartDate}T12:00:00`));
}
