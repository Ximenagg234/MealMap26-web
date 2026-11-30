'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { useAuthStore, useSessionReady } from '@/stores/auth-store';

// Muestra su contenido solo con una sesión vigente
export function RequireSession({ children }: { children: ReactNode }) {
  const router = useRouter();
  const ready = useSessionReady();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    // Al vencer el token se cierra la sesión sin esperar a que falle una petición
    const timer = setTimeout(
      () => void logout(),
      Math.max(user.expiresAt - Date.now(), 0),
    );
    return () => clearTimeout(timer);
  }, [ready, user, router, logout]);

  if (!ready || !user) return <LoadingScreen />;
  return children;
}
