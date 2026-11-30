export type Role = 'ADMIN' | 'USER';

export type SessionUser = {
  id: string;
  email: string;
  role: Role;
  expiresAt: number; // milisegundos desde epoch
};

// Solo lee el contenido para pintar la interfaz; la firma la valida la API en cada petición
export function readToken(token: string): SessionUser | null {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(payload), (c) => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes)) as {
      sub?: string;
      email?: string;
      role?: string;
      exp?: number;
    };
    const { sub, email, role, exp } = data;
    if (!sub || !email || !exp || (role !== 'ADMIN' && role !== 'USER')) {
      return null;
    }
    return { id: sub, email, role, expiresAt: exp * 1000 };
  } catch {
    return null;
  }
}
