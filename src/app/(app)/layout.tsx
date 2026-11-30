import type { ReactNode } from 'react';
import { RequireSession } from '@/components/auth/RequireSession';
import { AppShell } from '@/components/layout/AppShell';

export default function PrivateLayout({ children }: { children: ReactNode }) {
  return (
    <RequireSession>
      <AppShell>{children}</AppShell>
    </RequireSession>
  );
}
