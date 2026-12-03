import { splitRecipeName } from '@/lib/recipe-name';

// El nombre y, debajo, de quién es el estilo en la letra serif cursiva
export function RecipeName({ name }: { name: string }) {
  const { title, note } = splitRecipeName(name);
  return (
    <>
      {title}
      {note && (
        <>
          {' '}
          <span className="block font-display text-[0.9rem] leading-snug font-normal text-muted italic">
            {note}
          </span>
        </>
      )}
    </>
  );
}
