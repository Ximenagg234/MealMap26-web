import Link from 'next/link';
import type { NavItem } from '@/lib/navigation';

type NavLinkProps = { item: NavItem; active: boolean };

// Entrada de la barra inferior (móvil)
export function BottomNavLink({ item, active }: NavLinkProps) {
  const Icon = item.icon;
  const highlighted = active || item.featured;

  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-11 flex-1 flex-col items-center gap-1 rounded-button text-xs font-semibold ${active ? 'text-text' : 'text-muted'}`}
    >
      <span
        className={`grid place-items-center rounded-full ${item.featured ? '-mt-6 size-14 shadow-soft' : 'size-9'} ${highlighted ? 'bg-primary text-on-primary' : ''}`}
      >
        <Icon aria-hidden className="size-5" />
      </span>
      {item.label}
    </Link>
  );
}

// Entrada del menú lateral (escritorio)
export function SideNavLink({ item, active }: NavLinkProps) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-11 items-center gap-3 rounded-button px-4 font-semibold transition duration-200 ${active ? 'bg-primary text-on-primary' : 'text-muted hover:bg-soft hover:text-text'}`}
    >
      <Icon aria-hidden className="size-5" />
      {item.label}
    </Link>
  );
}
