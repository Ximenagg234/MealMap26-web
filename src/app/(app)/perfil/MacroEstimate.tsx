import { formatNumber } from '@/lib/catalog';
import { macroShares, type CompleteGoals } from '@/lib/macros';

// Diferencia a partir de la cual se avisa de que los macros no cuadran con las calorías
const TOLERANCE = 0.1;

// Cuántas calorías suman los macros escritos y cómo se reparten; avisa si se alejan de la meta
export function MacroEstimate({ goals }: { goals: CompleteGoals }) {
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
        {shares.map(({ macro, dot, percent }) => (
          <span key={macro} className={dot} style={{ width: `${percent}%` }} />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {shares.map(({ macro, name, dot, percent }) => (
          <li key={macro} className="flex items-center gap-1">
            <span aria-hidden className={`size-2 rounded-full ${dot}`} />
            {`${name} ${percent} %`}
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
