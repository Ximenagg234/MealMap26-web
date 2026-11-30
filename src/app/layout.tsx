import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MealMap',
  description: 'Planifica tus comidas con lo que tienes y compra solo lo necesario.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
