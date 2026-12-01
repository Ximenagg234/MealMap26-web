'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { TodayPlan } from '@/components/plan/TodayPlan';
import { PageHeader } from '@/components/ui/PageHeader';
import { navItemsFor } from '@/lib/navigation';
import { useAuthStore } from '@/stores/auth-store';

export default function HomePage() {
  const user = useAuthStore((state) => state.user);
  if (!user) return null;

  const shortcuts = navItemsFor(user.role).filter(
    (item) => item.href !== '/inicio',
  );

  return (
    <>
      <PageHeader title="Hola" description="¿Qué quieres hacer hoy?" />
      {user.role === 'USER' && <TodayPlan />}
      <ul className="grid gap-3 sm:grid-cols-2">
        {shortcuts.map(({ href, label, description, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full items-center gap-4 rounded-card bg-card p-4 shadow-soft transition duration-200 hover:bg-soft"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-soft">
                <Icon aria-hidden className="size-5" />
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{label}</span>
                <span className="block text-sm text-muted">{description}</span>
              </span>
              <ChevronRight aria-hidden className="size-5 text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
