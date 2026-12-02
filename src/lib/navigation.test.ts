import { describe, expect, it } from 'vitest';
import { canAccess, isInSection, navItemsFor } from './navigation';

describe('navegación por roles', () => {
  it('muestra al usuario sus secciones', () => {
    expect(navItemsFor('USER').map((item) => item.label)).toEqual([
      'Inicio',
      'Recetas',
      'Nevera',
      'Plan',
      'Mercado',
      'Perfil',
    ]);
  });

  it('muestra al administrador la gestión en lugar de nevera y plan', () => {
    expect(navItemsFor('ADMIN').map((item) => item.label)).toEqual([
      'Inicio',
      'Recetas',
      'Catálogo',
      'Usuarios',
      'Perfil',
    ]);
  });

  it.each([
    ['USER', '/admin/usuarios', false],
    ['USER', '/admin/catalogo/nuevo', false],
    ['USER', '/nevera', true],
    ['ADMIN', '/plan', false],
    ['ADMIN', '/admin/usuarios', true],
    ['USER', '/otra-ruta', true],
  ] as const)('%s en %s: %s', (role, path, allowed) => {
    expect(canAccess(path, role)).toBe(allowed);
  });

  it('no confunde rutas que comparten prefijo', () => {
    expect(isInSection('/planes', '/plan')).toBe(false);
    expect(isInSection('/plan/compras', '/plan')).toBe(true);
  });
});
