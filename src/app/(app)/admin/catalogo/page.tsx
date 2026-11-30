import type { Metadata } from 'next';
import { SectionPlaceholder } from '@/components/layout/SectionPlaceholder';

export const metadata: Metadata = { title: 'Catálogo | MealMap' };

export default function CatalogAdminPage() {
  return <SectionPlaceholder title="Catálogo" />;
}
