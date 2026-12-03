// Campo opcional de los formularios: vacío, una dirección https o una foto ya subida
export const IMAGE_URL_PATTERN = /^$|^https:\/\/\S+$|^\/photos\/[0-9a-f-]{36}$/;

// Las fotos subidas las sirve la API, a la que se llega a través de /backend
export function imageSrc(url: string): string {
  return url.startsWith('/photos/') ? `/backend${url}` : url;
}

const MAX_SIDE = 1200;

// Reduce la foto del celular antes de enviarla y la devuelve como JPEG en base64
export async function toUploadableJpeg(file: Blob): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
}
