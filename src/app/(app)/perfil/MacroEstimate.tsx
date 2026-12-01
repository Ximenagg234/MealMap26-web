import { formatNumber } from '@/lib/catalog';
import { MACRO_FIELDS, macroShares } from '@/lib/macros';

// Diferencia a partir de la cual se avisa de que los macros no cuadran con las calorías
const TOLERANCE = 0.1;

const DOTS = {
  protein: 'bg-macro-protein',
  carbs: 'bg-macro-carbs',
  fat: 'bg-macro-fat',
} as const;

type MacroEstimateProps = {
  goals: {
    dailyCalories: number;
    dailyProtein: number;
    dailyCarbs: number;
    dailyFat: number;
  };
};

const NAMES = new Map(MACRO_FIELDS.map(({ macro, name }) => [macro, name]));

// Cuántas calorías suman los macros escritos y cómo se reparten; avisa si se alejan de la meta
export function MacroEstimate({ goals }: MacroEstimateProps) {
  const { total, shares } = macroShares({
    protein: goals.dailyProtein,
    carbs: goals.dailyCarbs,
    fat: goals.dailyFat,
  });
  const far =
    Math.abs(total - goals.dailyCalories) / goals.dailyCalories > TOLERANCE;

  return (
    <section
      aria-label="Estimación de tus macros"
      className="flex flex-col gap-3 rounded-button bg-soft p-4"
    >
      <p className="text-sm font-semibold">
        {`Tus macros suman ≈ ${formatNumber(Math.round(total))} kcal`}
      </p>
      <div
        aria-hidden
        className="flex h-2 overflow-hidden rounded-full bg-border"
      >
        {shares.map(({ macro, percent }) => (
          <span
            key={macro}
            className={DOTS[macro]}
            style={{ width: `${percent}%` }}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {shares.map(({ macro, percent }) => (
          <li key={macro} className="flex items-center gap-1">
            <span
              aria-hidden
              className={`size-2 rounded-full ${DOTS[macro]}`}
            />
            {`${NAMES.get(macro)} ${percent} %`}
          </li>
        ))}
      </ul>
      {far && (
        <p className="text-sm text-muted">
          {`Queda lejos de tu meta de ${formatNumber(goals.dailyCalories)} kcal: ajusta las calorías o los macros para que cuadren.`}
        </p>
      )}
    </section>
  );
}
