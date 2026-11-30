import { describe, expect, it } from 'vitest';
import { ingredientVisual, normalize } from './ingredient-visuals';

// Los ingredientes que carga el seed de la API
const SEED = [
  'Pechuga de pollo',
  'Carne molida de res',
  'Salmón',
  'Atún en lata (al agua)',
  'Huevo',
  'Tofu firme',
  'Arroz blanco',
  'Pasta',
  'Avena',
  'Pan integral',
  'Lentejas',
  'Frijoles negros',
  'Garbanzos',
  'Papa',
  'Batata',
  'Tomate',
  'Cebolla',
  'Ajo',
  'Zanahoria',
  'Brócoli',
  'Espinaca',
  'Pimiento',
  'Aguacate',
  'Banano',
  'Leche',
  'Yogur griego natural',
  'Queso fresco',
  'Aceite de oliva',
  'Almendras',
  'Mantequilla de maní',
  'Muslo de pollo (sin piel)',
  'Sobrebarriga de res',
  'Lomo de cerdo',
  'Tilapia',
  'Camarón',
  'Queso mozzarella',
  'Yogur natural',
  'Frijol rojo',
  'Arveja verde',
  'Arroz integral',
  'Quinua',
  'Harina de maíz precocida',
  'Arepa de maíz',
  'Tortilla de trigo',
  'Yuca',
  'Arracacha',
  'Papa criolla',
  'Plátano maduro',
  'Plátano verde',
  'Maíz dulce',
  'Granola',
  'Ahuyama',
  'Habichuela',
  'Champiñones',
  'Lechuga',
  'Pepino',
  'Calabacín',
  'Coliflor',
  'Remolacha',
  'Repollo',
  'Cebolla larga',
  'Cilantro',
  'Limón',
  'Mango',
  'Papaya',
  'Piña',
  'Fresa',
  'Mora',
  'Manzana',
  'Aceite vegetal',
  'Mantequilla',
  'Maní',
  'Nueces',
  'Chía',
  'Panela',
  'Miel',
  'Salsa de soya',
];

describe('ingredientVisual', () => {
  it('todo ingrediente del seed tiene su propio ícono', () => {
    const fallback = ingredientVisual('algo desconocido').emoji;

    const without = SEED.filter(
      (name) => ingredientVisual(name).emoji === fallback,
    );

    expect(without).toEqual([]);
  });

  it.each([
    ['Pechuga de pollo', '🍗', 'proteinas'],
    ['Brócoli', '🥦', 'frescos'],
    ['Leche', '🥛', 'nevera'],
    ['Arroz blanco', '🍚', 'despensa'],
  ])('%s se ve como %s en %s', (name, emoji, group) => {
    expect(ingredientVisual(name)).toEqual({ emoji, group });
  });

  it('distingue nombres que se parecen', () => {
    expect(ingredientVisual('Papaya').emoji).toBe('🍈');
    expect(ingredientVisual('Papa criolla').emoji).toBe('🥔');
    expect(ingredientVisual('Fresa').emoji).toBe('🍓');
    expect(ingredientVisual('Lechuga').emoji).toBe('🥬');
    expect(ingredientVisual('Mantequilla').group).toBe('nevera');
    expect(ingredientVisual('Mantequilla de maní').group).toBe('despensa');
  });

  it('usa un ícono genérico para lo desconocido', () => {
    expect(ingredientVisual('Algo raro')).toEqual({
      emoji: '🍽️',
      group: 'despensa',
    });
  });
});

describe('normalize', () => {
  it('quita tildes y pasa a minúsculas', () => {
    expect(normalize('Piña Colada ÁÉÍÓÚ')).toBe('pina colada aeiou');
  });
});
