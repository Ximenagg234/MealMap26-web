import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from '@/components/brand/Logo';
import { GuestOnly } from './GuestOnly';

type AuthCardProps = {
  title: string;
  description: string;
  children: ReactNode;
  footer: { question: string; href: string; action: string };
};

export function AuthCard({
  title,
  description,
  children,
  footer,
}: AuthCardProps) {
  return (
    <GuestOnly>
      <main className="grid min-h-dvh place-items-center px-5 py-8">
        <div className="flex w-full max-w-md flex-col gap-6">
          <Link href="/" className="self-center rounded-button">
            <Logo />
          </Link>
          <section className="flex flex-col gap-6 rounded-sheet bg-card p-6 shadow-soft sm:p-8">
            <header className="flex flex-col gap-2">
              <h1 className="font-display text-3xl font-semibold">{title}</h1>
              <p className="text-muted">{description}</p>
            </header>
            {children}
          </section>
          <p className="text-center text-muted">
            {footer.question}{' '}
            <Link
              href={footer.href}
              className="inline-flex min-h-11 items-center rounded-button font-bold text-text underline underline-offset-4"
            >
              {footer.action}
            </Link>
          </p>
        </div>
      </main>
    </GuestOnly>
  );
}
