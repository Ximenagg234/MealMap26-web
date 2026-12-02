import type { Allergen, Diet } from './catalog';

// Restricciones alimentarias de la persona: la API las aplica sola al plan y a las sugerencias
export type Preferences = {
  dietPreference: Diet;
  avoidedAllergens: Allergen[];
  // Falso hasta que responde, aunque sea para decir que no tiene restricciones
  preferencesCompleted: boolean;
};

export const EMPTY_PREFERENCES: Preferences = {
  dietPreference: 'OMNIVORE',
  avoidedAllergens: [],
  preferencesCompleted: false,
};

export type PreferencesInput = Pick<
  Preferences,
  'dietPreference' | 'avoidedAllergens'
>;

// Las opciones de dieta que se muestran, de menos a más restrictiva
export const DIET_CHOICES: {
  value: Diet;
  title: string;
  description: string;
  emoji: string;
}[] = [
  {
    value: 'OMNIVORE',
    title: 'Sin restricción',
    description: 'Como de todo',
    emoji: '🍽️',
  },
  {
    value: 'VEGETARIAN',
    title: 'Vegetariana',
    description: 'Sin carne ni pescado',
    emoji: '🥚',
  },
  {
    value: 'VEGAN',
    title: 'Vegana',
    description: 'Sin ningún producto animal',
    emoji: '🥬',
  },
];
