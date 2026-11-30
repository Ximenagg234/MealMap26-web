'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { emailSchema, newPasswordSchema } from '@/lib/validation';
import { useAuthStore } from '@/stores/auth-store';

const schema = z
  .object({
    email: emailSchema,
    password: newPasswordSchema,
    confirmation: z.string().min(1, 'Repite tu contraseña'),
  })
  .refine((values) => values.password === values.confirmation, {
    path: ['confirmation'],
    message: 'Las contraseñas no coinciden',
  });

type RegisterValues = z.infer<typeof schema>;

export function RegisterForm() {
  const router = useRouter();
  const createAccount = useAuthStore((state) => state.register);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setServerError(null);
    try {
      await createAccount({ email, password });
      router.replace('/inicio');
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : 'No pudimos crear tu cuenta.',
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
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <TextField
        label="Repite la contraseña"
        type="password"
        autoComplete="new-password"
        error={errors.confirmation?.message}
        {...register('confirmation')}
      />

      <Button type="submit" loading={isSubmitting}>
        Crear cuenta
      </Button>
    </form>
  );
}
