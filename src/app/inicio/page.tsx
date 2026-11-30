'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/Button';
import { useAuthStore, useSessionReady } from '@/stores/auth-store';

export default function HomePage() {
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

  if (!ready || !user) {
    return (
      <p role="status" className="grid min-h-dvh place-items-center text-muted">
        Cargando…
      </p>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 px-5 py-8">
      <Logo />
      <section className="flex flex-col gap-3 rounded-card bg-card p-6 shadow-soft">
        <h1 className="text-2xl font-bold">Hola</h1>
        <p className="break-all text-muted">{user.email}</p>
        <p className="self-start rounded-full bg-soft px-3 py-1 text-sm font-semibold">
          {user.role === 'ADMIN' ? 'Administrador' : 'Usuario'}
        </p>
      </section>
      <Button variant="secondary" onClick={() => void logout()}>
        Cerrar sesión
      </Button>
    </main>
  );
}
