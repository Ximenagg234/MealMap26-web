import { ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { buttonStyles } from '@/components/ui/button-styles';
import { EmptyState } from '@/components/ui/EmptyState';

export function AccessDenied() {
  return (
    <EmptyState
      icon={ShieldAlert}
      title="No tienes acceso a esta sección"
      description="Tu rol no permite ver esta página."
    >
      <Link href="/inicio" className={buttonStyles('primary')}>
        Volver al inicio
      </Link>
    </EmptyState>
  );
}
