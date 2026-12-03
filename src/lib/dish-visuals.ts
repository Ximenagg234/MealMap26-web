import { normalize } from './ingredient-visuals';

// Dibujo del plato cuando la receta todavía no tiene foto; gana la primera palabra que coincida
const DISHES: [RegExp, string][] = [
  [/sancocho|sopa|crema de|caldo|ajiaco|ramen/, '🍲'],
  [/arroz|risotto|paella/, '🍚'],
  [/pasta|espagueti|lasana|noqui|fettuc|macarron/, '🍝'],
  [/pizza/, '🍕'],
  [/hamburguesa/, '🍔'],
  [/taco|burrito|quesadilla/, '🌮'],
  [/arepa|pan\b|panes|brioche|focaccia/, '🍞'],
  [/ensalada/, '🥗'],
  [/torta|pastel|cupcake|ponque|cheesecake/, '🍰'],
  [/galleta|achira/, '🍪'],
  [/helado|paleta/, '🍨'],
  [/flan|postre|natilla|leche asada/, '🍮'],
  [/jugo|batido|limonada|bebida|cafe|chocolate caliente|agua de|masato/, '🥤'],
  [/huevo|omelet|tortilla/, '🍳'],
  [/pancake|waffle|crepe/, '🥞'],
  [/pollo|pavo/, '🍗'],
  [/pescado|salmon|atun|tilapia/, '🐟'],
  [/camaron|marisco/, '🦐'],
  [/carne|res\b|lomo|cerdo|costilla|chicharron|bandeja/, '🥩'],
  [/salsa|aderezo|hogao|guacamole/, '🥣'],
];

export function dishEmoji(name: string): string {
  const text = normalize(name);
  return DISHES.find(([rule]) => rule.test(text))?.[1] ?? '🍽️';
}
