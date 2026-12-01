import { formatNumber, type Macros } from '@/lib/catalog';
import { MACRO_FIELDS, type MacroGoals } from '@/lib/macros';

type DayTotalsProps = { totals: Macros; goals: MacroGoals };

// Total del día frente a las metas; sin una meta solo se muestra el total
export function DayTotals({ totals, goals }: DayTotalsProps) {
  return (
    <ul className="flex flex-col gap-4">
      {MACRO_FIELDS.map(({ key, macro, name, unit }) => {
        const value = totals[macro];
        const goal = goals[key];
        const text =
          goal === null
            ? `${formatNumber(value)} ${unit}`
            : `${formatNumber(value)} / ${formatNumber(goal)} ${unit}`;
        // Una meta en 0 no se puede dividir: su barra queda vacía
        const percent = goal ? Math.min(100, (value / goal) * 100) : 0;

        return (
          <li key={key} className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-semibold">{name}</span>
              <span className="font-bold tabular-nums">{text}</span>
            </div>
            {goal !== null && (
              <div
                role="progressbar"
                aria-label={`Avance de ${name.toLowerCase()}`}
                aria-valuemin={0}
                aria-valuemax={goal}
                aria-valuenow={Math.min(value, goal)}
                className="h-2 overflow-hidden rounded-full bg-border"
              >
                <div
                  className="h-full rounded-full bg-focus"
                  style={{ width: `${percent}%` }}
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
