'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { usePreferencesStore } from '@/stores/preferences-store';

export const PREFERENCES_PATH = '/restricciones';

// La primera vez que una persona (con rol de usuario) entra, se le preguntan sus restricciones
// alimentarias. El administrador no las necesita: no usa la nevera ni el plan.
export function PreferencesGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const { preferences, status, load } = usePreferencesStore();
  const isUser = user?.role === 'USER';

  useEffect(() => {
    if (isUser) void load();
  }, [isUser, user?.id, load]);

  const mustAnswer =
    isUser && status === 'ready' && !preferences.preferencesCompleted;

  useEffect(() => {
    if (mustAnswer && pathname !== PREFERENCES_PATH) {
      router.replace(PREFERENCES_PATH);
    }
  }, [mustAnswer, pathname, router]);

  return children;
}
