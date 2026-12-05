import type { MetadataRoute } from 'next';

// Permite instalar Antojo como aplicación desde el navegador del celular o del computador.
// Los colores son los de los tokens de globals.css (matcha de marca y fondo crema).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Antojo',
    short_name: 'Antojo',
    description:
      'Planifica tus comidas con lo que tienes y compra solo lo necesario.',
    lang: 'es',
    start_url: '/inicio',
    scope: '/',
    display: 'standalone',
    background_color: '#3f6b4f',
    theme_color: '#3f6b4f',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
