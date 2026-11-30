import type { Metadata } from 'next';
import { SectionPlaceholder } from '@/components/layout/SectionPlaceholder';

export const metadata: Metadata = { title: 'Recetas | MealMap' };

export default function RecipesPage() {
  return <SectionPlaceholder title="Recetas" />;
}
