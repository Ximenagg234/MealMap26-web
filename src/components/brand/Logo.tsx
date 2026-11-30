import { Salad } from 'lucide-react';

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-bold">
      <span className="grid size-10 place-items-center rounded-full bg-primary text-on-primary">
        <Salad aria-hidden className="size-5" />
      </span>
      MealMap
    </span>
  );
}
