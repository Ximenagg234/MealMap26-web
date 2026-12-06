import type { Metadata, Viewport } from 'next';
import { Fraunces, Plus_Jakarta_Sans, Sniglet } from 'next/font/google';
import { Splash } from '@/components/brand/Splash';
import { THEME_INIT_SCRIPT } from '@/lib/theme';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
});

const fraunces = Fraunces({
  variable: '--font-fraunces',
  subsets: ['latin'],
  style: ['normal', 'italic'],
});

// Para el nombre y los rótulos que acompañan a los dibujos
const sniglet = Sniglet({
  variable: '--font-sniglet',
  subsets: ['latin'],
  weight: ['400', '800'],
});

// Dirección pública: con ella las vistas previas al compartir el enlace llevan la URL completa
const SITE_URL = 'https://meal-map26-propio.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Antojo',
  description:
    'Planifica tus comidas con lo que tienes y compra solo lo necesario.',
  // Ícono para "Agregar a pantalla de inicio" en iPhone (el resto sale del manifiesto)
  icons: {
    icon: '/icon.png',
    apple: '/icons/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    siteName: 'Antojo',
    locale: 'es_CO',
    title: 'Antojo',
    description: 'Recetas de la familia, tu plan de comidas y tu mercado.',
  },
  appleWebApp: { capable: true, title: 'Antojo', statusBarStyle: 'default' },
};

// Color de la barra del navegador en el celular, según el tema del sistema
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbf6ee' },
    { media: '(prefers-color-scheme: dark)', color: '#11120e' },
  ],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="es"
      className={`${jakarta.variable} ${fraunces.variable} ${sniglet.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh antialiased">
        <Splash />
        {children}
      </body>
    </html>
  );
}
