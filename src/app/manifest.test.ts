import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import manifest from './manifest';

describe('manifest de la aplicación', () => {
  const data = manifest();

  it('se abre como aplicación independiente en el inicio', () => {
    expect(data.display).toBe('standalone');
    expect(data.start_url).toBe('/inicio');
    expect(data.name).toBe('MealMap');
  });

  it('declara los íconos que exigen los navegadores para instalar', () => {
    const sizes = data.icons?.map((icon) => icon.sizes);

    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    expect(data.icons?.some((icon) => icon.purpose === 'maskable')).toBe(true);
  });

  it('cada ícono existe en public', () => {
    for (const icon of data.icons ?? []) {
      expect(existsSync(join(process.cwd(), 'public', icon.src))).toBe(true);
    }
  });
});
