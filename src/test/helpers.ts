import { vi } from 'vitest';
import type { Role } from '@/lib/jwt';
import { useAuthStore } from '@/stores/auth-store';

// Token con la forma que emite la API; la firma no se valida en el navegador
export function fakeToken(payload: Record<string, unknown> = {}): string {
  const data = {
    sub: 'user-1',
    email: 'ana@example.com',
    role: 'USER',
    exp: Math.floor(Date.now() / 1000) + 3600,
    ...payload,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const body = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `header.${body}.signature`;
}

export function signIn(role: Role = 'USER', expiresInMs = 3_600_000) {
  useAuthStore.setState({
    token: fakeToken({ role }),
    user: {
      id: 'user-1',
      email: 'ana@example.com',
      role,
      expiresAt: Date.now() + expiresInMs,
    },
  });
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

// Sustituye fetch por una cola de respuestas, en orden
export function mockFetch(...responses: Response[]) {
  const fetchMock = vi.fn<typeof fetch>();
  for (const response of responses) fetchMock.mockResolvedValueOnce(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}
