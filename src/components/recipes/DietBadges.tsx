import {
  ALLERGEN_LABELS,
  DIET_LABELS,
  type Allergen,
  type Diet,
} from '@/lib/catalog';

type Props = { diet: Diet; allergens: Allergen[] };

// Etiqueta de dieta y alérgenos de una receta. Las recetas con carne o pescado no llevan etiqueta
// de dieta: lo que importa para ellas son los alérgenos.
export function DietBadges({ diet, allergens }: Props) {
  if (diet === 'OMNIVORE' && allergens.length === 0) return null;

  return (
    <div className="flex flex-col gap-1 text-sm">
      {diet !== 'OMNIVORE' && (
        <span className="w-fit rounded-full bg-primary px-3 py-1 font-semibold text-on-primary">
          {DIET_LABELS[diet]}
        </span>
      )}
      {allergens.length > 0 && (
        <p className="text-muted">
          Contiene:{' '}
          {allergens.map((allergen) => ALLERGEN_LABELS[allergen]).join(', ')}
        </p>
      )}
    </div>
  );
}
