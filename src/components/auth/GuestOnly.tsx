'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { useAuthStore, useSessionReady } from '@/stores/auth-store';

// Quien ya tiene sesión no vuelve a las pantallas de acceso
export function GuestOnly({ children }: { children: ReactNode }) {
  const router = useRouter();
  const ready = useSessionReady();
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (ready && user) router.replace('/inicio');
  }, [ready, user, router]);

  if (!ready || user) return <LoadingScreen />;
  return children;
}
