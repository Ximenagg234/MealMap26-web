import type { IngredientType, Macros, Unit } from './catalog';

// Formas del plan semanal tal como las entrega la API

export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';

export type PlanRecipe = Macros & {
  id: string;
  name: string;
  prepTimeMinutes: number;
  imageUrl?: string | null;
};

export type PlanMeal = { mealType: MealType; recipe: PlanRecipe };

// dayOfWeek: 1 = lunes ... 7 = domingo
export type PlanDay = { dayOfWeek: number; meals: PlanMeal[]; totals: Macros };

export type WeeklyPlan = {
  id: string;
  weekStartDate: string;
  days: PlanDay[];
};

// label es el texto listo para mostrar, por ejemplo "1,06 kg de pechuga de pollo".
// Una línea es un ingrediente en una unidad: ingredientId y unit la identifican
export type ShoppingItem = {
  ingredientId: string;
  name: string;
  quantity: number;
  unit: Unit;
  label: string;
  type: IngredientType;
  bought: boolean;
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

export const DAY_SHORT_NAMES = [
  'Lun',
  'Mar',
  'Mié',
  'Jue',
  'Vie',
  'Sáb',
  'Dom',
];

// Número del día del mes: weekStartDate es el lunes y dayOfWeek cuenta desde 1
export function dayNumber(weekStartDate: string, dayOfWeek: number): number {
  const date = new Date(`${weekStartDate}T12:00:00`);
  date.setDate(date.getDate() + dayOfWeek - 1);
  return date.getDate();
}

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
