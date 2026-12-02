import { describe, expect, it } from 'vitest';
import { IMAGE_URL_PATTERN } from './images';

describe('dirección de una foto', () => {
  it('solo admite vacío o https', () => {
    expect(IMAGE_URL_PATTERN.test('')).toBe(true);
    expect(IMAGE_URL_PATTERN.test('https://ejemplo.test/a.jpg')).toBe(true);
    expect(IMAGE_URL_PATTERN.test('http://ejemplo.test/a.jpg')).toBe(false);
  });
});
