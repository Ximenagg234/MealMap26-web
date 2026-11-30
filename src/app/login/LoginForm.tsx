'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { ApiError } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';

const schema = z.object({
  email: z.string().trim().pipe(z.email('Escribe un correo válido')),
  password: z.string().min(1, 'Escribe tu contraseña'),
  totpCode: z
    .string()
    .regex(/^(\d{6})?$/, 'El código tiene 6 dígitos')
    .optional(),
});

type LoginValues = z.infer<typeof schema>;

// Mensaje con el que la API pide el segundo factor
const NEEDS_CODE = 'Se requiere el código 2FA';

export function LoginForm() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [needsCode, setNeedsCode] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async ({ email, password, totpCode }) => {
    setServerError(null);
    try {
      await login({ email, password, totpCode: totpCode || undefined });
      router.replace('/inicio');
    } catch (error) {
      if (error instanceof ApiError && error.message === NEEDS_CODE) {
        setNeedsCode(true);
        return;
      }
      setServerError(
        error instanceof Error ? error.message : 'No pudimos iniciar sesión.',
      );
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {serverError && <Alert message={serverError} />}

      <TextField
        label="Correo"
        type="email"
        autoComplete="email"
        placeholder="tu@correo.com"
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        label="Contraseña"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      {needsCode && (
        <>
          <p role="status" className="text-sm text-muted">
            Tu cuenta tiene verificación en dos pasos. Escribe el código de tu
            aplicación de autenticación.
          </p>
          <TextField
            label="Código de verificación"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            autoFocus
            error={errors.totpCode?.message}
            {...register('totpCode')}
          />
        </>
      )}

      <Button type="submit" loading={isSubmitting}>
        Entrar
      </Button>
    </form>
  );
}
