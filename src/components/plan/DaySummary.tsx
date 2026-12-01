import {
  Droplet,
  Drumstick,
  Flame,
  Wheat,
  type LucideIcon,
} from 'lucide-react';
import { Ring } from '@/components/ui/Ring';
import { formatNumber, type Macros } from '@/lib/catalog';
import { goalProgress, MACRO_FIELDS, type MacroGoals } from '@/lib/macros';

// Ícono y color de cada macro; el orden y los colores son los mismos en toda la aplicación
const MACRO_STYLES: Record<
  'protein' | 'carbs' | 'fat',
  { icon: LucideIcon; color: string }
> = {
  protein: { icon: Drumstick, color: 'text-macro-protein' },
  carbs: { icon: Wheat, color: 'text-macro-carbs' },
  fat: { icon: Droplet, color: 'text-macro-fat' },
};

const MACROS = MACRO_FIELDS.filter(
  (
    field,
  ): field is (typeof MACRO_FIELDS)[number] & {
    macro: keyof typeof MACRO_STYLES;
  } => field.macro !== 'calories',
);

type DaySummaryProps = { totals: Macros; goals: MacroGoals };

// Las calorías del día en grande y una tarjeta con anillo por macro; sin meta solo se muestra el total
export function DaySummary({ totals, goals }: DaySummaryProps) {
  const calorieGoal = goals.dailyCalories;

  return (
    <div className="flex flex-col gap-3">
      <section
        aria-label="Calorías"
        className="flex items-center justify-between gap-4 rounded-card bg-card p-5 shadow-soft"
      >
        <p className="flex flex-col gap-1">
          <span className="text-4xl font-bold tabular-nums">
            {formatNumber(Math.round(totals.calories))}
            {calorieGoal !== null && (
              <span className="text-lg font-semibold text-muted">
                {' '}
                / {formatNumber(calorieGoal)}
              </span>
            )}
          </span>
          <span className="text-sm text-muted">kcal de hoy</span>
        </p>
        <Ring
          fraction={goalProgress(totals.calories, calorieGoal)}
          size={72}
          strokeWidth={6}
          label="Calorías"
        >
          <Flame aria-hidden className="size-6" />
        </Ring>
      </section>

      <ul className="grid grid-cols-3 gap-3">
        {MACROS.map(({ key, macro, name }) => {
          const { icon: Icon, color } = MACRO_STYLES[macro];
          const goal = goals[key];

          return (
            <li
              key={key}
              className="flex flex-col items-center gap-2 rounded-card bg-card p-3 text-center shadow-soft"
            >
              <Ring
                fraction={goalProgress(totals[macro], goal)}
                size={56}
                strokeWidth={5}
                colorClass={color}
                label={name}
              >
                <Icon aria-hidden className="size-5" />
              </Ring>
              <span className="text-sm font-semibold">{name}</span>
              <span className="text-sm tabular-nums">
                <span className="font-bold">
                  {formatNumber(totals[macro])} g
                </span>
                {goal !== null && (
                  <span className="text-muted"> / {formatNumber(goal)} g</span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
