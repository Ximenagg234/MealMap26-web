'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import type { MacroGoals } from '@/lib/macros';
import { formatWeek, todayDayOfWeek, type WeeklyPlan } from '@/lib/meal-plan';
import { DayMeals } from './DayMeals';
import { DaySelector } from './DaySelector';
import { DayTotals } from './DayTotals';

type WeekPlanProps = {
  plan: WeeklyPlan;
  goals: MacroGoals;
  onRegenerate: () => void;
};

// El plan de la semana: el día elegido (por defecto hoy) con sus comidas y sus totales
export function WeekPlan({ plan, goals, onRegenerate }: WeekPlanProps) {
  const today = todayDayOfWeek();
  const [selected, setSelected] = useState(today);
  const day = plan.days[selected - 1];

  return (
    <div className="flex flex-col gap-5">
      <p className="text-muted">Semana del {formatWeek(plan.weekStartDate)}</p>
      <DaySelector selected={selected} today={today} onSelect={setSelected} />
      <DayMeals meals={day.meals} />
      <section
        aria-labelledby="day-totals-title"
        className="flex flex-col gap-4 rounded-card bg-card p-6 shadow-soft"
      >
        <h2 id="day-totals-title" className="text-lg font-semibold">
          Total del día
        </h2>
        <DayTotals totals={day.totals} goals={goals} />
      </section>
      <Button variant="secondary" onClick={onRegenerate}>
        Volver a generar
      </Button>
    </div>
  );
}
