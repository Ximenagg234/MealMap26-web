// Muchas recetas guardan de quién es el estilo entre paréntesis al final del nombre
const NOTE = /\s*\((al estilo [^()]+|mis notas)\)/gi;

export function splitRecipeName(name: string): { title: string; note: string } {
  const notes = [...name.matchAll(NOTE)].map((match) => match[1]);
  return { title: name.replace(NOTE, '').trim(), note: notes.join(' · ') };
}

// Para etiquetas de texto plano, como las de los botones
export function recipeLabel(name: string): string {
  const { title, note } = splitRecipeName(name);
  return note ? `${title}, ${note}` : title;
}
