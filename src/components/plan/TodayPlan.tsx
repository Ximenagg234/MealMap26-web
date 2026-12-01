'use client';

import { CalendarDays } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';
import { buttonStyles } from '@/components/ui/button-styles';
import { DataState } from '@/components/ui/DataState';
import { EmptyState } from '@/components/ui/EmptyState';
import type { MacroGoals } from '@/lib/macros';
import { todayDayOfWeek, type PlanDay } from '@/lib/meal-plan';
import { selectGoalsMissing, useMacrosStore } from '@/stores/macros-store';
import { useMealPlanStore } from '@/stores/meal-plan-store';
import { DayMeals } from './DayMeals';
import { DaySummary } from './DaySummary';

function TodaySummary({ day, goals }: { day: PlanDay; goals: MacroGoals }) {
  return (
    <>
      <section
        aria-labelledby="today-progress-title"
        className="flex flex-col gap-3"
      >
        <h3 id="today-progress-title" className="text-lg font-semibold">
          Avance de hoy
        </h3>
        <DaySummary totals={day.totals} goals={goals} />
      </section>
      <section
        aria-labelledby="today-meals-title"
        className="flex flex-col gap-3"
      >
        <h3 id="today-meals-title" className="text-lg font-semibold">
          Comidas de hoy
        </h3>
        <DayMeals meals={day.meals} />
      </section>
      <Link href="/plan" className={buttonStyles('secondary')}>
        Ver el plan completo
      </Link>
    </>
  );
}

// Resumen del día para la pantalla de inicio: las comidas de hoy y el avance frente a las metas
export function TodayPlan() {
  const { plan, status, error, load } = useMealPlanStore();
  const goals = useMacrosStore((state) => state.goals);
  const goalsMissing = useMacrosStore(selectGoalsMissing);
  const loadGoals = useMacrosStore((state) => state.load);

  useEffect(() => {
    void load();
    void loadGoals();
  }, [load, loadGoals]);

  return (
    <section aria-labelledby="today-title" className="flex flex-col gap-4">
      <h2 id="today-title" className="sr-only">
        Tu día de hoy
      </h2>
      <DataState
        status={status}
        error={error}
        isEmpty={status !== 'ready'}
        emptyTitle="Sin plan"
        emptyDescription="Todavía no hay un plan para esta semana."
        onRetry={() => void load()}
      >
        {plan ? (
          <TodaySummary day={plan.days[todayDayOfWeek() - 1]} goals={goals} />
        ) : (
          <EmptyState
            icon={CalendarDays}
            title="Aún no tienes un plan"
            description={
              goalsMissing
                ? 'Para armarlo primero guarda tus metas diarias de macros.'
                : 'Genera tu plan y aquí verás qué comer hoy.'
            }
          >
            <Link
              href={goalsMissing ? '/perfil' : '/plan'}
              className={buttonStyles()}
            >
              {goalsMissing ? 'Configurar mis metas' : 'Generar mi plan'}
            </Link>
          </EmptyState>
        )}
      </DataState>
    </section>
  );
}
