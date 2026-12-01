import { CalendarDays, Flame } from 'lucide-react';
import Link from 'next/link';
import { MacroDots } from '@/components/recipes/MacroDots';
import { Button } from '@/components/ui/Button';
import { buttonStyles } from '@/components/ui/button-styles';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatNumber } from '@/lib/catalog';
import { hasAllGoals, type MacroGoals } from '@/lib/macros';

type NoPlanProps = {
  goals: MacroGoals;
  goalsMissing: boolean;
  loading: boolean;
  onGenerate: () => void;
};

// Sin plan: muestra con qué metas se armará; si faltan se envía al perfil, porque la API no arma el plan sin ellas
export function NoPlan({
  goals,
  goalsMissing,
  loading,
  onGenerate,
}: NoPlanProps) {
  return (
    <EmptyState
      icon={CalendarDays}
      title="Aún no tienes un plan"
      description={
        goalsMissing
          ? 'Para armarlo primero guarda tus metas diarias de macros.'
          : 'Armamos tus siete días con cuatro comidas cada uno, cerca de tus metas.'
      }
    >
      {!goalsMissing && hasAllGoals(goals) && (
        <div className="flex flex-col items-center gap-2">
          <p className="flex items-center gap-1 font-bold tabular-nums">
            <Flame aria-hidden className="size-4 text-focus" />
            {formatNumber(goals.dailyCalories)} kcal al día
          </p>
          <MacroDots
            macros={{
              calories: goals.dailyCalories,
              protein: goals.dailyProtein,
              carbs: goals.dailyCarbs,
              fat: goals.dailyFat,
            }}
          />
        </div>
      )}
      {goalsMissing ? (
        <Link href="/perfil" className={buttonStyles()}>
          Configurar mis metas
        </Link>
      ) : (
        <Button loading={loading} onClick={onGenerate}>
          Generar plan
        </Button>
      )}
    </EmptyState>
  );
}
