import type { Metadata } from 'next';
import { AuthCard } from '@/components/auth/AuthCard';
import { RegisterForm } from './RegisterForm';

export const metadata: Metadata = { title: 'Crear cuenta | MealMap' };

export default function RegisterPage() {
  return (
    <AuthCard
      title="Crea tu cuenta"
      description="Empieza a planear tus comidas en un minuto."
      footer={{
        question: '¿Ya tienes cuenta?',
        href: '/login',
        action: 'Iniciar sesión',
      }}
    >
      <RegisterForm />
    </AuthCard>
  );
}
