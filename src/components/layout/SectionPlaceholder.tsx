import { Hammer } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';

// Marca las secciones cuya pantalla todavía no está desarrollada
export function SectionPlaceholder({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <EmptyState
        icon={Hammer}
        title="Sección en construcción"
        description="Pronto podrás usarla desde aquí."
      />
    </>
  );
}
