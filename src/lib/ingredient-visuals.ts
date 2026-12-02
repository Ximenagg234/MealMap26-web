// Cada ingrediente se muestra como una tarjeta con ícono. La API no entrega imagen,
// así que el emoji se deduce del nombre; el tipo sí lo entrega la API.

// La primera regla que coincide gana: los nombres compuestos van antes que la palabra suelta
// ("caldo de pollo" antes que "pollo"). Sin emoji propio se usa el más cercano.
const RULES: [RegExp, string][] = [
  // Preparaciones y productos cuyo nombre incluye otro ingrediente
  [/^(caldo|fondo|veloute|sofrito)|hogao/, '🍲'],
  [/^(huesos|carcasas)/, '🦴'],
  [/hojuelas de maiz/, '🥣'],
  [/fruto del pan/, '🍈'],
  [/dulce de leche/, '🍯'],
  [/estabilizante/, '🧪'],
  [/azafran de raiz/, '🫚'],
  [/azafran/, '🌼'],
  [/queso|cuajada/, '🧀'],
  [/jugo de tamarindo/, '🧃'],
  [/datiles/, '🌰'],
  [/brevas|borojo/, '🍈'],
  [/carambolo/, '⭐'],
  [/^cascaras de camaron/, '🦐'],
  [/^esencia|humo liquido|brillo neutro/, '🧪'],
  [/^helado|estabilizante para helados/, '🍨'],
  [/^(salsa de soya|salsa negra|salsa inglesa|salsa teriyaki)/, '🥫'],
  [/salsa (bechamel|a la crema|holandesa|bearnesa)/, '🥣'],
  [/tabasco|siracha|dulce de chile/, '🌶️'],
  [/salsa|pasta de tomate|pure de tomate/, '🥫'],
  [/mayonesa|mostaza|tahini|pasta de achiote/, '🫙'],
  [/mermelada|compota|coulis/, '🫙'],
  [/mantequilla de (mani|almendras)|crema de avellanas/, '🥜'],
  [/mantequilla|margarina|manteca de cacao/, '🧈'],
  [/aceite de oliva|aceituna/, '🫒'],
  [/aceite de coco/, '🥥'],
  [/aceite de ajonjoli/, '🫙'],
  [/aceite/, '🌻'],
  [/leche de coco|crema de coco|coco/, '🥥'],
  [/leche condensada|dulce de leche/, '🥫'],
  [/crema de ron/, '🥃'],

  // Bebidas y licores
  [/^agua de azahar/, '🌸'],
  [/^agua$/, '💧'],
  [/\bvino|jerez/, '🍷'],
  [/cerveza/, '🍺'],
  [/sake/, '🍶'],
  [/aguardiente|vodka|tequila/, '🍸'],
  [/brandy|conac|\bron\b|licor/, '🥃'],
  [/gaseosa|kola/, '🥤'],
  [/cafe/, '☕'],
  [/^jugo de naranja/, '🍊'],
  [/^jugo de limon/, '🍋'],
  [/tamarindo/, '🫘'],

  // Dulces y repostería
  [/chocolate con crema|galleta|soletillas/, '🍪'],
  [/chocolate|cacao|\bmilo\b/, '🍫'],
  [/azucar|endulzante|glucosa|confites/, '🍬'],
  [/jarabe|panela|miel/, '🍯'],
  [/masmelo|bocadillo|fruta cristalizada|naranja confitada/, '🍬'],
  [/bizcochuelo|premezcla para macarons/, '🍰'],
  [/pancakes/, '🥞'],
  [/oblea/, '🧇'],
  [/bunuelo/, '🍩'],
  [/gelatina|pectina|cuajo/, '🍮'],
  [/ralladura de citricos/, '🍋'],
  [/bicarbonato|polvo de hornear|cremor|acido citrico|mejorador/, '🧂'],
  [/levadura/, '🍞'],
  [/proteina en polvo/, '🥤'],

  // Especias, hierbas y condimentos
  [/^sal$|sazonador|tajin/, '🧂'],
  [/pimienta roja|cayena|paprika|chile|chipotle|\baji\b|curry/, '🌶️'],
  [/pimienta|clavo|comino|nuez moscada|zumaque|azafran/, '🧂'],
  [/canela/, '🪵'],
  [/anis/, '⭐'],
  [/cardamomo|semillas de cilantro|semillas de amapola/, '🌱'],
  [/jengibre/, '🫚'],
  [
    /albahaca|oregano|tomillo|romero|laurel|eneldo|estragon|perejil|perifollo|poleo|guascas|cimarron|hierbabuena|limoncillo/,
    '🌿',
  ],
  [/\bflor/, '🌺'],
  [/vinagre/, '🍾'],

  // Carnes, aves y pescados
  [/hamburguesa vegetal|seitan|tempeh/, '🌱'],
  [/pan de hamburguesa/, '🍞'],
  [/tocineta|chicharron|empella|jamon/, '🥓'],
  [/chorizo|longaniza|salchicha|morcilla|tripa/, '🌭'],
  [/pato|codorniz/, '🦆'],
  [/pavo/, '🦃'],
  [/gallina/, '🐔'],
  [/\bpollo/, '🍗'],
  [/conejo/, '🐇'],
  [/cordero/, '🐑'],
  [/cochinillo|rabito|pata de cerdo|costillas de cerdo/, '🍖'],
  [/costillas|\brabo\b|cola de res|osobuco|espinazo/, '🍖'],
  [/sangre/, '🩸'],
  [/pepino de res/, '🥩'],
  [/\b(res|cerdo|sobrebarriga|lomo|anca|ternera)\b|mondongo/, '🥩'],
  [/camaron|langostino/, '🦐'],
  [/langosta|crawfish/, '🦞'],
  [/jaiba/, '🦀'],
  [/calamar/, '🦑'],
  [/pulpo/, '🐙'],
  [/ostras|almejas|mejillones|piangua/, '🦪'],
  [/caracol/, '🐚'],
  [
    /salmon|tilapia|atun|anchoa|sardina|bagre|berrugate|bocachico|caviar|corvina|gamitana|lenguado|lisa|merluza|mero|mojarra|pargo|pirarucu|robalo|sierra|toyo|trucha|pescado/,
    '🐟',
  ],

  // Huevos, lácteos y tofu
  [/tofu/, '🥡'],
  [/huevo|yema/, '🥚'],
  [/\bleche\b/, '🥛'],
  [/yogur|crema agria/, '🥣'],
  [/crema/, '🥛'],
  [/queso/, '🧀'],

  // Cereales, panes y harinas
  [/fideos/, '🍜'],
  [/pasta filo/, '🥟'],
  [/pasta/, '🍝'],
  [/hojas de arroz/, '🥟'],
  [/arepa/, '🫓'],
  [/tortilla|pan pita/, '🫓'],
  [/baguette/, '🥖'],
  [/\bpan\b|panko/, '🍞'],
  [/nachos|carantanta/, '🌮'],
  [/palomitas/, '🍿'],
  [/harina de almendras/, '🥜'],
  [/arroz/, '🍚'],
  [/maiz/, '🌽'],
  [/harina|almidon|avena|granola|quinua|trigo|semola|cuscus|mijo|farina/, '🌾'],

  // Legumbres, frutos secos y semillas
  [/lentejas|frijol|garbanzos|arveja|habas/, '🫘'],
  [
    /castana|nuez del brasil|nueces|almendras|\bmani\b|pistacho|maranon|\bpinones|frutos secos/,
    '🥜',
  ],
  [/girasol/, '🌻'],
  [/semillas de calabaza/, '🎃'],
  [/chia|ajonjoli|linaza|germen/, '🌱'],

  // Tubérculos y verduras
  [/batata|yuca|arracacha|remolacha|name|ullucos/, '🍠'],
  [/\bpapa\b/, '🥔'],
  [/tomate de arbol/, '🍅'],
  [/tomate/, '🍅'],
  [/cebollin|puerro|cebolla larga/, '🌱'],
  [/cebolla|echalote/, '🧅'],
  [/\bajo\b/, '🧄'],
  [/zanahoria/, '🥕'],
  [/brocoli|coliflor/, '🥦'],
  [
    /espinaca|lechuga|repollo|cilantro|kale|rucula|apio|brotes|hojas de parra|alcachofa/,
    '🥬',
  ],
  [/alga/, '🌊'],
  [/pimiento|pimenton/, '🫑'],
  [/berenjena/, '🍆'],
  [/aguacate/, '🥑'],
  [/champinones/, '🍄'],
  [/pepin|calabacin|habichuela|okra|esparragos|alcaparras|vitoria/, '🥒'],
  [/ahuyama/, '🎃'],
  [/rabano/, '🥕'],

  // Frutas
  [/banano|platano/, '🍌'],
  [/limon/, '🍋'],
  [/naranja|mandarina|toronja|lulo/, '🍊'],
  [/mango/, '🥭'],
  [/papaya|melon|badea/, '🍈'],
  [/\bpina\b/, '🍍'],
  [/sandia/, '🍉'],
  [/fresa|frambuesa|\bmora\b/, '🍓'],
  [/arandanos|agraz/, '🫐'],
  [/uvas|pasas|corozo/, '🍇'],
  [/cereza/, '🍒'],
  [/manzana/, '🍎'],
  [/fruto del pan/, '🍈'],
  [/pera/, '🍐'],
  [/durazno|chontaduro/, '🍑'],
  [/ciruelas/, '🍇'],
  [/kiwi|guayaba|guanabana|feijoa/, '🥝'],
  [/maracuya|curuba|uchuva|carambolo|lichi|copoazu/, '🍋'],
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
