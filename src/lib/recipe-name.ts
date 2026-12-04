// Muchas recetas guardan de quién es el estilo entre paréntesis al final del nombre
const NOTE = /\s*\((al estilo [^()]+|mis notas)\)/gi;

// Las firmadas se guardan como apuntes de alguien; se muestran como los demás estilos
const SIGNED =
  /\((?:([^()]+?), )?(?:versión )?(Juliana Álvarez|Carolina Loaiza), mis notas\)/gi;

const asStyle = (_: string, detail: string | undefined, author: string) =>
  `${detail ? `(${detail}) ` : ''}(al estilo ${author})`;

export function splitRecipeName(stored: string): {
  title: string;
  note: string;
} {
  const name = stored.replace(SIGNED, asStyle);
  const notes = [...name.matchAll(NOTE)].map((match) => match[1]);
  return { title: name.replace(NOTE, '').trim(), note: notes.join(' · ') };
}

// Para etiquetas de texto plano, como las de los botones
export function recipeLabel(name: string): string {
  const { title, note } = splitRecipeName(name);
  return note ? `${title}, ${note}` : title;
}
