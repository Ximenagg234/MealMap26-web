import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { PlateArt } from '@/components/brand/PlateArt';
import { buttonStyles } from '@/components/ui/button-styles';

export default function WelcomePage() {
  return (
    <main className="flex min-h-dvh flex-col bg-hero text-on-hero">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 py-6 lg:px-8">
        <header>
          <Logo />
        </header>

        <div className="flex flex-1 flex-col items-center justify-center gap-10 py-10 lg:flex-row lg:justify-between">
          <PlateArt className="w-64 max-w-full sm:w-80 lg:order-2 lg:w-96" />

          <section className="flex max-w-md flex-col gap-5 text-center lg:text-left">
            <h1 className="font-display text-4xl leading-tight font-semibold sm:text-5xl">
              Come bien con lo que ya tienes
            </h1>
            <p className="text-base leading-relaxed text-hero-muted">
              Registra tu nevera, define tus metas de macros y recibe un plan
              semanal con su lista de compras.
            </p>
            <Link href="/registro" className={buttonStyles('primary')}>
              Crear cuenta
            </Link>
            <Link href="/login" className={buttonStyles('secondary')}>
              Iniciar sesión
            </Link>
          </section>
        </div>
      </div>
    </main>
  );
}
