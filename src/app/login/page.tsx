import type { Metadata } from 'next';
import { AuthCard } from '@/components/auth/AuthCard';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Iniciar sesión | MealMap' };

export default function LoginPage() {
  return (
    <AuthCard
      title="Qué bueno verte"
      description="Entra para ver tu plan de la semana."
      footer={{
        question: '¿No tienes cuenta?',
        href: '/registro',
        action: 'Crear cuenta',
      }}
    >
      <LoginForm />
    </AuthCard>
  );
}
