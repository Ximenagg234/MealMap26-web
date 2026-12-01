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
};

const field = (
  key: MacroGoalKey,
  macro: keyof Macros,
  name: string,
  unit: string,
): MacroField => ({ key, macro, name, unit, label: `${name} (${unit})` });

// El orden es el mismo en toda la aplicación: calorías, proteína, carbohidratos y grasas
export const MACRO_FIELDS: MacroField[] = [
  field('dailyCalories', 'calories', 'Calorías', 'kcal'),
  field('dailyProtein', 'protein', 'Proteína', 'g'),
  field('dailyCarbs', 'carbs', 'Carbohidratos', 'g'),
  field('dailyFat', 'fat', 'Grasas', 'g'),
];

export type GramMacro = Exclude<keyof Macros, 'calories'>;

// Inicial, punto y color de cada macro que se mide en gramos
const GRAM_STYLES: Record<
  GramMacro,
  { letter: string; dot: string; color: string }
> = {
  protein: {
    letter: 'P',
    dot: 'bg-macro-protein',
    color: 'text-macro-protein',
  },
  carbs: { letter: 'C', dot: 'bg-macro-carbs', color: 'text-macro-carbs' },
  fat: { letter: 'G', dot: 'bg-macro-fat', color: 'text-macro-fat' },
};

// Los macros en gramos (todos menos las calorías) con cómo se dibuja cada uno
export const GRAM_MACROS = MACRO_FIELDS.flatMap((info) => {
  const { macro } = info;
  return macro === 'calories'
    ? []
    : [{ ...info, macro, ...GRAM_STYLES[macro] }];
});

// Avance frente a la meta, de 0 en adelante; null si no hay meta y 0 si la meta es 0 (no se puede dividir)
export function goalProgress(
  value: number,
  goal: number | null,
): number | null {
  if (goal === null) return null;
  return goal === 0 ? 0 : value / goal;
}

// Calorías que aporta cada gramo de cada macro
const KCAL_PER_GRAM: Record<GramMacro, number> = {
  protein: 4,
  carbs: 4,
  fat: 9,
};

type MacroShare = (typeof GRAM_MACROS)[number] & { percent: number };

// Calorías que suman unos gramos de macros y qué parte (en %) aporta cada uno
export function macroShares(grams: Record<GramMacro, number>): {
  total: number;
  shares: MacroShare[];
} {
  const parts = GRAM_MACROS.map((info) => ({
    info,
    kcal: grams[info.macro] * KCAL_PER_GRAM[info.macro],
  }));
  const total = parts.reduce((sum, { kcal }) => sum + kcal, 0);

  return {
    total,
    shares: parts.map(({ info, kcal }) => ({
      ...info,
      percent: total === 0 ? 0 : Math.round((kcal / total) * 100),
    })),
  };
}

export type CompleteGoals = { [K in MacroGoalKey]: number };

// Sin las cuatro metas la API no arma el plan semanal
export function hasAllGoals(goals: MacroGoals): goals is CompleteGoals {
  return MACRO_FIELDS.every(({ key }) => goals[key] !== null);
}
