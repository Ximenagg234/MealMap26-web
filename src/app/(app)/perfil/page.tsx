'use client';

import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { ROLE_LABELS } from '@/lib/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { MacroGoalsCard } from './MacroGoalsCard';
import { PreferencesCard } from './PreferencesCard';
import { ThemeCard } from './ThemeCard';
import { TwoFactorCard } from './TwoFactorCard';

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  if (!user) return null;

  return (
    <>
      <PageHeader title="Perfil" />
      <section className="flex flex-col items-start gap-3 rounded-card bg-card p-6 shadow-soft">
        <p className="font-semibold break-all">{user.email}</p>
        <p className="rounded-full bg-soft px-3 py-1 text-sm font-semibold">
          {ROLE_LABELS[user.role]}
        </p>
      </section>
      <MacroGoalsCard />
      <PreferencesCard />
      <ThemeCard />
      <TwoFactorCard />
      <Button variant="secondary" onClick={() => void logout()}>
        <LogOut aria-hidden className="size-5" />
        Cerrar sesión
      </Button>
    </>
  );
}
