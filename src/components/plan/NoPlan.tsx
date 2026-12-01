import { CalendarDays } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { buttonStyles } from '@/components/ui/button-styles';
import { EmptyState } from '@/components/ui/EmptyState';

type NoPlanProps = {
  goalsMissing: boolean;
  loading: boolean;
  onGenerate: () => void;
};

// Sin plan: si faltan las metas se envía al perfil, porque la API no arma el plan sin ellas
export function NoPlan({ goalsMissing, loading, onGenerate }: NoPlanProps) {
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
