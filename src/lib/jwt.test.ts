import { describe, expect, it } from 'vitest';
import { fakeToken } from '@/test/helpers';
import { readToken } from './jwt';

describe('readToken', () => {
  it('extrae el usuario y convierte el vencimiento a milisegundos', () => {
    expect(readToken(fakeToken({ exp: 2000, role: 'ADMIN' }))).toEqual({
      id: 'user-1',
      email: 'ana@example.com',
      role: 'ADMIN',
      expiresAt: 2_000_000,
    });
  });

  it('conserva los caracteres con tilde', () => {
    const user = readToken(fakeToken({ email: 'josé@example.com' }));

    expect(user?.email).toBe('josé@example.com');
  });

  it.each([
    ['sin id', { sub: undefined }],
    ['sin correo', { email: undefined }],
    ['sin vencimiento', { exp: undefined }],
    ['con un rol desconocido', { role: 'ROOT' }],
  ])('rechaza un token %s', (_case, payload) => {
    expect(readToken(fakeToken(payload))).toBeNull();
  });

  it.each(['', 'abc', 'a.b.c'])('rechaza el texto inválido "%s"', (value) => {
    expect(readToken(value)).toBeNull();
  });
});
