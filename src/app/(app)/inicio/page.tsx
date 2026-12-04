'use client';

import Link from 'next/link';
import { Cravings } from '@/components/home/Cravings';
import { TodayPlan } from '@/components/plan/TodayPlan';
import { PageHeader } from '@/components/ui/PageHeader';
import { greeting } from '@/lib/featured';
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
      <PageHeader
        title={greeting(new Date())}
        description="¿Qué se te antoja hoy?"
      />
      <Cravings />
      {user.role === 'USER' && <TodayPlan />}
      <ul className="grid grid-cols-2 gap-3">
        {shortcuts.map(({ href, label, description, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full flex-col gap-3 rounded-card bg-card p-4 shadow-soft transition duration-200 hover:bg-soft"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-soft">
                <Icon aria-hidden className="size-5" />
              </span>
              <span className="flex flex-col gap-1">
                <span className="font-semibold">{label}</span>
                <span className="hidden text-sm text-muted sm:block">
                  {description}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
