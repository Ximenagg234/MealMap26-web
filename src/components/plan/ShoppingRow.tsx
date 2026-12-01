import { ingredientVisual } from '@/lib/ingredient-visuals';
import type { ShoppingItem } from '@/lib/meal-plan';
import { splitLabel } from '@/lib/shopping';

type ShoppingRowProps = {
  item: ShoppingItem;
  checked: boolean;
  onToggle: () => void;
};

// Un ingrediente con su casilla, su ícono y la cantidad resaltada a la derecha
export function ShoppingRow({ item, checked, onToggle }: ShoppingRowProps) {
  const { quantity, text } = splitLabel(item.label);

  return (
    <li>
      <label className="flex cursor-pointer items-center gap-3 p-4">
        <input
          type="checkbox"
          checked={checked}
          onChange={onToggle}
          aria-label={item.label}
          className="size-5 shrink-0 accent-primary"
        />
        <span aria-hidden className="text-xl">
          {ingredientVisual(item.name).emoji}
        </span>
        <span
          className={`flex-1 break-words ${checked ? 'text-muted line-through' : 'font-semibold'}`}
        >
          {text}
        </span>
        {quantity && (
          <span
            className={`shrink-0 font-bold tabular-nums ${checked ? 'text-muted' : 'text-focus'}`}
          >
            {quantity}
          </span>
        )}
      </label>
    </li>
  );
}
