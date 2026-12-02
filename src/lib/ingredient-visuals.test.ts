import { describe, expect, it } from 'vitest';
import { ingredientEmoji, normalize } from './ingredient-visuals';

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
    const fallback = ingredientEmoji('algo desconocido');

    const without = SEED.filter((name) => ingredientEmoji(name) === fallback);

    expect(without).toEqual([]);
  });

  it.each([
    ['Pechuga de pollo', '🍗'],
    ['Brócoli', '🥦'],
    ['Leche', '🥛'],
    ['Arroz blanco', '🍚'],
  ])('%s se ve como %s', (name, emoji) => {
    expect(ingredientEmoji(name)).toBe(emoji);
  });

  it.each([
    ['Albahaca', '🌿'],
    ['Aceitunas', '🫒'],
    ['Aceite de coco', '🥥'],
    ['Agua', '💧'],
    ['Chicharrón', '🥓'],
    ['Caldo de pollo', '🍲'],
    ['Azúcar morena', '🍬'],
    ['Pimienta roja en hojuelas', '🌶️'],
    ['Salsa negra', '🥫'],
    ['Piñones', '🥜'],
    ['Champiñones', '🍄'],
    ['Repollo', '🥬'],
    ['Coliflor', '🥦'],
    ['Queso crema', '🧀'],
  ])('%s usa el ícono más cercano: %s', (name, emoji) => {
    expect(ingredientEmoji(name)).toBe(emoji);
  });

  it('distingue nombres que se parecen', () => {
    expect(ingredientEmoji('Papaya')).toBe('🍈');
    expect(ingredientEmoji('Papa criolla')).toBe('🥔');
    expect(ingredientEmoji('Fresa')).toBe('🍓');
    expect(ingredientEmoji('Lechuga')).toBe('🥬');
    expect(ingredientEmoji('Mantequilla')).toBe('🧈');
    expect(ingredientEmoji('Mantequilla de maní')).toBe('🥜');
  });

  it('usa un ícono genérico para lo desconocido', () => {
    expect(ingredientEmoji('Algo raro')).toBe('🍽️');
  });
});

describe('normalize', () => {
  it('quita tildes y pasa a minúsculas', () => {
    expect(normalize('Piña Colada ÁÉÍÓÚ')).toBe('pina colada aeiou');
  });
});
