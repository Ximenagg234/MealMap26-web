import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Iniciar sesión | MealMap' };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-8">
      <div className="flex w-full max-w-md flex-col gap-6">
        <Link href="/" className="self-center rounded-button">
          <Logo />
        </Link>
        <section className="flex flex-col gap-6 rounded-sheet bg-card p-6 shadow-soft sm:p-8">
          <header className="flex flex-col gap-2">
            <h1 className="font-display text-3xl font-semibold">
              Qué bueno verte
            </h1>
            <p className="text-muted">Entra para ver tu plan de la semana.</p>
          </header>
          <LoginForm />
        </section>
      </div>
    </main>
  );
}
