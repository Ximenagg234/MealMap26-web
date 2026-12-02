import type { ReactNode } from 'react';
import { RequireSession } from '@/components/auth/RequireSession';
import { PreferencesGate } from '@/components/preferences/PreferencesGate';
import { AppShell } from '@/components/layout/AppShell';

export default function PrivateLayout({ children }: { children: ReactNode }) {
  return (
    <RequireSession>
      <PreferencesGate>
        <AppShell>{children}</AppShell>
      </PreferencesGate>
    </RequireSession>
  );
}
