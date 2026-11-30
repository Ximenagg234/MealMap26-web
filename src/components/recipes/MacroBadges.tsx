import { formatNumber, type Macros } from '@/lib/catalog';

const ITEMS: { key: keyof Macros; label: string; unit: string }[] = [
  { key: 'calories', label: 'Calorías', unit: 'kcal' },
  { key: 'protein', label: 'Proteína', unit: 'g' },
  { key: 'carbs', label: 'Carbohidratos', unit: 'g' },
  { key: 'fat', label: 'Grasas', unit: 'g' },
];

// Macros por porción
export function MacroBadges({ macros }: { macros: Macros }) {
  return (
    <dl className="flex flex-wrap gap-2 text-sm">
      {ITEMS.map(({ key, label, unit }) => (
        <div key={key} className="rounded-full bg-soft px-3 py-1">
          <dt className="text-muted">{label}</dt>
          <dd className="font-semibold">
            {formatNumber(macros[key])} {unit}
          </dd>
        </div>
      ))}
    </dl>
  );
}
