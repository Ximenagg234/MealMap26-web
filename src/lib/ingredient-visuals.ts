// Cada ingrediente se muestra como una tarjeta con ícono. La API no entrega imagen,
// así que el emoji se deduce del nombre; el tipo sí lo entrega la API.

// La primera regla que coincide gana, por eso "mantequilla de maní" va antes que "mantequilla"
const RULES: [RegExp, string][] = [
  [/mantequilla de mani/, '🥜'],
  [/mantequilla/, '🧈'],
  [/aceite/, '🫒'],
  [/pollo/, '🍗'],
  [/\b(res|cerdo|sobrebarriga|lomo)\b/, '🥩'],
  [/salmon|tilapia|atun/, '🐟'],
  [/camaron/, '🦐'],
  [/tofu/, '🥡'],
  [/huevo/, '🥚'],
  [/\bleche\b/, '🥛'],
  [/yogur/, '🥣'],
  [/queso/, '🧀'],
  [/arroz/, '🍚'],
  [/pasta/, '🍝'],
  [/harina|quinua|avena|granola/, '🌾'],
  [/\bpan\b|tortilla|arepa/, '🍞'],
  [/lentejas|frijol|garbanzos|arveja/, '🫘'],
  [/almendras|nueces|\bmani\b|chia/, '🥜'],
  [/panela|miel/, '🍯'],
  [/salsa/, '🥫'],
  [/batata|yuca|arracacha|remolacha/, '🍠'],
  [/\bpapa\b/, '🥔'],
  [/tomate/, '🍅'],
  [/cebolla/, '🧅'],
  [/\bajo\b/, '🧄'],
  [/zanahoria/, '🥕'],
  [/brocoli|coliflor/, '🥦'],
  [/espinaca|lechuga|repollo|cilantro/, '🥬'],
  [/pimiento/, '🫑'],
  [/aguacate/, '🥑'],
  [/banano|platano/, '🍌'],
  [/maiz/, '🌽'],
  [/champinones/, '🍄'],
  [/pepino|calabacin|habichuela/, '🥒'],
  [/ahuyama/, '🎃'],
  [/limon/, '🍋'],
  [/mango/, '🥭'],
  [/papaya/, '🍈'],
  [/pina/, '🍍'],
  [/fresa|mora/, '🍓'],
  [/manzana/, '🍎'],
];

const FALLBACK = '🍽️';

// Sin tildes ni mayúsculas para que "Brócoli" y "brocoli" coincidan
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function ingredientEmoji(name: string): string {
  const key = normalize(name);
  return RULES.find(([pattern]) => pattern.test(key))?.[1] ?? FALLBACK;
}
