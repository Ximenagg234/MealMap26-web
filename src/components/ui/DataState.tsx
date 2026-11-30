import { SearchX } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Status } from '@/stores/create-resource-store';
import { Alert } from './Alert';
import { Button } from './Button';
import { EmptyState } from './EmptyState';

type DataStateProps = {
  status: Status;
  error: string | null;
  isEmpty: boolean;
  emptyTitle: string;
  emptyDescription: string;
  onRetry: () => void;
  children: ReactNode;
};

// Los cuatro estados de toda lista: cargando, con error, vacía y con datos
export function DataState({
  status,
  error,
  isEmpty,
  emptyTitle,
  emptyDescription,
  onRetry,
  children,
}: DataStateProps) {
  if (status === 'error') {
    return (
      <div className="flex flex-col gap-3">
        <Alert message={error ?? 'No pudimos cargar los datos.'} />
        <Button variant="secondary" onClick={onRetry}>
          Reintentar
        </Button>
      </div>
    );
  }
  if (status === 'idle' || (status === 'loading' && isEmpty)) {
    return (
      <p role="status" className="py-10 text-center text-muted">
        Cargando…
      </p>
    );
  }
  if (isEmpty) {
    return (
      <EmptyState
        icon={SearchX}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }
  return <>{children}</>;
}
