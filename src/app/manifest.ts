import type { MetadataRoute } from 'next';

// Permite instalar MealMap como aplicación desde el navegador del celular o del computador.
// Los colores son los de los tokens de globals.css (lima de marca y fondo claro).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MealMap',
    short_name: 'MealMap',
    description:
      'Planifica tus comidas con lo que tienes y compra solo lo necesario.',
    lang: 'es',
    start_url: '/inicio',
    scope: '/',
    display: 'standalone',
    background_color: '#f7f9f4',
    theme_color: '#a8e05a',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
