// Cada ingrediente se muestra como una tarjeta con ícono y se agrupa por tipo.
// La API no entrega imagen ni tipo, así que se deducen del nombre.

export const GROUPS = {
  frescos: 'Frescos',
  proteinas: 'Proteínas',
  nevera: 'Lácteos y huevos',
  despensa: 'Despensa',
} as const;

export type Group = keyof typeof GROUPS;

type Visual = { emoji: string; group: Group };

// La primera regla que coincide gana, por eso "mantequilla de maní" va antes que "mantequilla"
const RULES: [RegExp, Visual][] = [
  [/mantequilla de mani/, { emoji: '🥜', group: 'despensa' }],
  [/mantequilla/, { emoji: '🧈', group: 'nevera' }],
  [/aceite/, { emoji: '🫒', group: 'despensa' }],
  [/pollo/, { emoji: '🍗', group: 'proteinas' }],
  [/\b(res|cerdo|sobrebarriga|lomo)\b/, { emoji: '🥩', group: 'proteinas' }],
  [/salmon|tilapia|atun/, { emoji: '🐟', group: 'proteinas' }],
  [/camaron/, { emoji: '🦐', group: 'proteinas' }],
  [/tofu/, { emoji: '🥡', group: 'proteinas' }],
  [/huevo/, { emoji: '🥚', group: 'nevera' }],
  [/\bleche\b/, { emoji: '🥛', group: 'nevera' }],
  [/yogur/, { emoji: '🥣', group: 'nevera' }],
  [/queso/, { emoji: '🧀', group: 'nevera' }],
  [/arroz/, { emoji: '🍚', group: 'despensa' }],
  [/pasta/, { emoji: '🍝', group: 'despensa' }],
  [/harina|quinua|avena|granola/, { emoji: '🌾', group: 'despensa' }],
  [/\bpan\b|tortilla|arepa/, { emoji: '🍞', group: 'despensa' }],
  [/lentejas|frijol|garbanzos|arveja/, { emoji: '🫘', group: 'despensa' }],
  [/almendras|nueces|\bmani\b|chia/, { emoji: '🥜', group: 'despensa' }],
  [/panela|miel/, { emoji: '🍯', group: 'despensa' }],
  [/salsa/, { emoji: '🥫', group: 'despensa' }],
  [/batata|yuca|arracacha|remolacha/, { emoji: '🍠', group: 'frescos' }],
  [/\bpapa\b/, { emoji: '🥔', group: 'frescos' }],
  [/tomate/, { emoji: '🍅', group: 'frescos' }],
  [/cebolla/, { emoji: '🧅', group: 'frescos' }],
  [/\bajo\b/, { emoji: '🧄', group: 'frescos' }],
  [/zanahoria/, { emoji: '🥕', group: 'frescos' }],
  [/brocoli|coliflor/, { emoji: '🥦', group: 'frescos' }],
  [/espinaca|lechuga|repollo|cilantro/, { emoji: '🥬', group: 'frescos' }],
  [/pimiento/, { emoji: '🫑', group: 'frescos' }],
  [/aguacate/, { emoji: '🥑', group: 'frescos' }],
  [/banano|platano/, { emoji: '🍌', group: 'frescos' }],
  [/maiz/, { emoji: '🌽', group: 'frescos' }],
  [/champinones/, { emoji: '🍄', group: 'frescos' }],
  [/pepino|calabacin|habichuela/, { emoji: '🥒', group: 'frescos' }],
  [/ahuyama/, { emoji: '🎃', group: 'frescos' }],
  [/limon/, { emoji: '🍋', group: 'frescos' }],
  [/mango/, { emoji: '🥭', group: 'frescos' }],
  [/papaya/, { emoji: '🍈', group: 'frescos' }],
  [/pina/, { emoji: '🍍', group: 'frescos' }],
  [/fresa|mora/, { emoji: '🍓', group: 'frescos' }],
  [/manzana/, { emoji: '🍎', group: 'frescos' }],
];

const FALLBACK: Visual = { emoji: '🍽️', group: 'despensa' };

// Sin tildes ni mayúsculas para que "Brócoli" y "brocoli" coincidan
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function ingredientVisual(name: string): Visual {
  const key = normalize(name);
  return RULES.find(([pattern]) => pattern.test(key))?.[1] ?? FALLBACK;
}
