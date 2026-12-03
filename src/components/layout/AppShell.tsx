'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Logo } from '@/components/brand/Logo';
import { canAccess, isInSection, navItemsFor } from '@/lib/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { AccessDenied } from './AccessDenied';
import { BottomNavLink, SideNavLink } from './NavLink';

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  if (!user) return null;

  const items = navItemsFor(user.role);

  return (
    <div className="min-h-dvh lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-8 border-r border-border bg-card p-5 lg:flex">
        <Logo />
        <nav aria-label="Principal" className="flex flex-col gap-1">
          {items.map((item) => (
            <SideNavLink
              key={item.href}
              item={item}
              active={isInSection(pathname, item.href)}
            />
          ))}
        </nav>
      </aside>

      <div className="flex-1">
        <header className="app-bar px-5 pt-5 lg:hidden">
          <Logo />
        </header>
        <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 pt-6 pb-32 lg:py-10">
          {canAccess(pathname, user.role) ? children : <AccessDenied />}
        </main>
      </div>

      <nav
        aria-label="Principal"
        className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex rounded-full border border-border bg-card/90 p-2 shadow-soft backdrop-blur-lg lg:hidden"
      >
        {items.map((item) => (
          <BottomNavLink
            key={item.href}
            item={item}
            active={isInSection(pathname, item.href)}
          />
        ))}
      </nav>
    </div>
  );
}
