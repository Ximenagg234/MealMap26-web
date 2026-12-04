import { splitRecipeName } from './recipe-name';

// Recetas sin firma en el nombre: las que trae la aplicación
export const HOUSE_ORIGIN = 'De la casa';

// Firmas sin tarjeta propia: sus recetas se miran junto a mis notas
const WITH_MY_NOTES = ['Juliana Álvarez', 'Carolina Loaiza'];

export function originOf(name: string): string {
  const [first] = splitRecipeName(name).note.split(' · ');
  if (!first) return HOUSE_ORIGIN;
  const style = first.replace(/^al estilo /i, '');
  return style === first || WITH_MY_NOTES.includes(style) ? 'Mis notas' : style;
}

// Los orígenes presentes en una lista, de más a menos recetas; las de la casa al final
export function countOrigins(names: string[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const name of names) {
    const origin = originOf(name);
    counts.set(origin, (counts.get(origin) ?? 0) + 1);
  }
  return [...counts].sort(
    ([a, countA], [b, countB]) =>
      Number(a === HOUSE_ORIGIN) - Number(b === HOUSE_ORIGIN) ||
      countB - countA,
  );
}
