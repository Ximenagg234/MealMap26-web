import {
  BookOpen,
  CalendarDays,
  House,
  Refrigerator,
  Settings2,
  ShoppingBasket,
  UserRound,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import type { Role } from './jwt';

export type NavItem = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  roles: Role[];
  featured?: boolean; // botón central resaltado en la barra inferior
};

const EVERYONE: Role[] = ['USER', 'ADMIN'];

// Fuente única de las secciones: define el menú y quién puede entrar a cada ruta
export const NAV_ITEMS: NavItem[] = [
  {
    href: '/inicio',
    label: 'Inicio',
    description: 'Resumen de tu cuenta',
    icon: House,
    roles: EVERYONE,
  },
  {
    href: '/recetas',
    label: 'Recetas',
    description: 'Explora el catálogo de recetas',
    icon: BookOpen,
    roles: EVERYONE,
  },
  {
    href: '/nevera',
    label: 'Nevera',
    description: 'Tus ingredientes y qué cocinar con ellos',
    icon: Refrigerator,
    roles: ['USER'],
    featured: true,
  },
  {
    href: '/plan',
    label: 'Plan',
    description: 'Tu semana y la lista de compras',
    icon: CalendarDays,
    roles: ['USER'],
  },
  {
    href: '/mercado',
    label: 'Mercado',
    description: 'Elige recetas y arma tu lista de compras',
    icon: ShoppingBasket,
    roles: ['USER'],
  },
  {
    href: '/admin/catalogo',
    label: 'Catálogo',
    description: 'Categorías, ingredientes y recetas',
    icon: Settings2,
    roles: ['ADMIN'],
  },
  {
    href: '/admin/usuarios',
    label: 'Usuarios',
    description: 'Cuentas y asignación de roles',
    icon: UsersRound,
    roles: ['ADMIN'],
  },
  {
    href: '/perfil',
    label: 'Perfil',
    description: 'Tus datos y tu sesión',
    icon: UserRound,
    roles: EVERYONE,
  },
];

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Administrador',
  USER: 'Usuario',
};

export function navItemsFor(role: Role): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}

export function isInSection(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

// Las rutas que no pertenecen a ninguna sección solo exigen sesión
export function canAccess(pathname: string, role: Role): boolean {
  const section = NAV_ITEMS.find((item) => isInSection(pathname, item.href));
  return !section || section.roles.includes(role);
}
