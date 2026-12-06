import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import RootLayout, { metadata, viewport } from './layout';

vi.mock('next/font/google', () => ({
  Fraunces: () => ({ variable: 'font-display' }),
  Sniglet: () => ({ variable: 'font-logo' }),
  Plus_Jakarta_Sans: () => ({ variable: 'font-body' }),
}));

describe('RootLayout', () => {
  it('declara el idioma, las fuentes y el contenido', () => {
    const html = renderToStaticMarkup(
      <RootLayout params={Promise.resolve({})}>contenido</RootLayout>,
    );

    expect(html).toContain('lang="es"');
    expect(html).toContain('class="font-body font-display font-logo"');
    expect(html).toContain('contenido');
  });

  it('define el título de la aplicación', () => {
    expect(metadata.title).toBe('Antojo');
  });

  it('define la vista previa al compartir el enlace', () => {
    expect(String(metadata.metadataBase)).toBe(
      'https://meal-map26-propio.vercel.app/',
    );
    expect(metadata.openGraph).toMatchObject({ siteName: 'Antojo' });
  });

  it('prepara la instalación como aplicación', () => {
    expect(metadata.appleWebApp).toMatchObject({ capable: true });
    expect(metadata.icons).toMatchObject({
      apple: '/icons/apple-touch-icon.png',
    });
    expect(viewport.themeColor).toHaveLength(2);
  });
});
