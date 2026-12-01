import type { Role } from './jwt';

// Una cuenta tal como la lista la API para la administración (nunca trae contraseña ni secreto de 2FA)
export type UserAccount = {
  id: string;
  email: string;
  role: Role;
  twoFAEnabled: boolean;
  createdAt: string;
};

const date = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long' });

// "2026-10-01T12:00:00.000Z" -> "1 de octubre de 2026"
export function formatDate(isoDate: string): string {
  return date.format(new Date(isoDate));
}
