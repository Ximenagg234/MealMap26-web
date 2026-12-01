import { useEffect } from 'react';
import { selectGoalsMissing, useMacrosStore } from './macros-store';
import { useMealPlanStore } from './meal-plan-store';

// El plan de la semana y las metas con las que se arma: pide ambos al montar la pantalla que lo use
export function useCurrentPlan() {
  const { plan, status, error, load, generate } = useMealPlanStore();
  const goals = useMacrosStore((state) => state.goals);
  const goalsMissing = useMacrosStore(selectGoalsMissing);
  const loadGoals = useMacrosStore((state) => state.load);

  useEffect(() => {
    void load();
    void loadGoals();
  }, [load, loadGoals]);

  return { plan, status, error, goals, goalsMissing, reload: load, generate };
}
