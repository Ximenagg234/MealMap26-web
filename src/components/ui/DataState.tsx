import { SearchX } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Status } from '@/stores/create-resource-store';
import { Alert } from './Alert';
import { Button } from './Button';
import { EmptyState } from './EmptyState';

// El vacío es un aviso con título y descripción, o un contenido propio (por ejemplo con una acción)
type EmptyProps =
  | { emptyTitle: string; emptyDescription: string; emptyContent?: never }
  | { emptyContent: ReactNode; emptyTitle?: never; emptyDescription?: never };

type DataStateProps = EmptyProps & {
  status: Status;
  error: string | null;
  isEmpty: boolean;
  onRetry: () => void;
  children: ReactNode;
};

// Los cuatro estados de toda lista: cargando, con error, vacía y con datos
export function DataState(props: DataStateProps) {
  const { status, error, isEmpty, onRetry, children } = props;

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
    if (props.emptyTitle === undefined) return <>{props.emptyContent}</>;
    return (
      <EmptyState
        icon={SearchX}
        title={props.emptyTitle}
        description={props.emptyDescription}
      />
    );
  }
  return <>{children}</>;
}
