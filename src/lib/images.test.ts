import { afterEach, describe, expect, it, vi } from 'vitest';
import { IMAGE_URL_PATTERN, imageSrc, toUploadableJpeg } from './images';

describe('dirección de una foto', () => {
  it('solo admite vacío o https', () => {
    expect(IMAGE_URL_PATTERN.test('')).toBe(true);
    expect(IMAGE_URL_PATTERN.test('https://ejemplo.test/a.jpg')).toBe(true);
    expect(IMAGE_URL_PATTERN.test('http://ejemplo.test/a.jpg')).toBe(false);
  });
});

describe('imageSrc', () => {
  it('lleva las fotos subidas por /backend y deja igual las externas', () => {
    expect(imageSrc('/photos/abc')).toBe('/backend/photos/abc');
    expect(imageSrc('https://ejemplo.test/a.jpg')).toBe(
      'https://ejemplo.test/a.jpg',
    );
  });
});

describe('toUploadableJpeg', () => {
  afterEach(() => vi.restoreAllMocks());

  it('reduce las fotos grandes y las devuelve en base64', async () => {
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn().mockResolvedValue({ width: 4000, height: 3000 }),
    );
    const drawImage = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage,
    } as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
      'data:image/jpeg;base64,abcd',
    );

    expect(await toUploadableJpeg(new Blob())).toBe('abcd');
    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 1200, 900);
    vi.unstubAllGlobals();
  });
});
