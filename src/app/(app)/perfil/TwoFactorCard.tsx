'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { ApiError } from '@/lib/api';
import { totpCodeSchema } from '@/lib/validation';
import { authRequest } from '@/stores/auth-store';

type Setup = { secret: string; qrCode: string };

type Step =
  { name: 'idle' } | { name: 'setup'; setup: Setup } | { name: 'active' };

const schema = z.object({ code: totpCodeSchema });

type CodeValues = z.infer<typeof schema>;

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : 'No pudimos completar la solicitud.';

export function TwoFactorCard() {
  const [step, setStep] = useState<Step>({ name: 'idle' });
  const [starting, setStarting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CodeValues>({ resolver: zodResolver(schema) });

  async function start() {
    setServerError(null);
    setStarting(true);
    try {
      const setup = await authRequest<Setup>('/auth/2fa/enable', {
        method: 'POST',
      });
      setStep({ name: 'setup', setup });
    } catch (error) {
      // La API no informa el estado: un 409 es la señal de que ya estaba activa
      if (error instanceof ApiError && error.status === 409) {
        setStep({ name: 'active' });
      } else {
        setServerError(messageOf(error));
      }
    } finally {
      setStarting(false);
    }
  }

  const confirm = handleSubmit(async ({ code }) => {
    setServerError(null);
    try {
      await authRequest('/auth/2fa/verify', { method: 'POST', body: { code } });
      setStep({ name: 'active' });
    } catch (error) {
      setServerError(messageOf(error));
    }
  });

  return (
    <section
      aria-labelledby="two-factor-title"
      className="flex flex-col gap-4 rounded-card bg-card p-6 shadow-soft"
    >
      <header className="flex flex-col gap-1">
        <h2 id="two-factor-title" className="text-lg font-semibold">
          Verificación en dos pasos
        </h2>
        <p className="text-muted">
          Además de tu contraseña, se pedirá un código de una aplicación de
          autenticación.
        </p>
      </header>

      {serverError && <Alert message={serverError} />}

      {step.name === 'idle' && (
        <Button
          variant="secondary"
          loading={starting}
          onClick={() => void start()}
        >
          Activar verificación
        </Button>
      )}

      {step.name === 'setup' && (
        <form onSubmit={confirm} noValidate className="flex flex-col gap-4">
          <p>Escanea el código con tu aplicación de autenticación.</p>
          <Image
            src={step.setup.qrCode}
            alt="Código QR para activar la verificación en dos pasos"
            width={200}
            height={200}
            unoptimized
            className="self-center rounded-button"
          />
          <p className="text-sm text-muted">
            Si no puedes escanearlo, escribe esta clave:{' '}
            <code className="font-semibold break-all text-text">
              {step.setup.secret}
            </code>
          </p>
          <TextField
            label="Código de verificación"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            error={errors.code?.message}
            {...register('code')}
          />
          <Button type="submit" loading={isSubmitting}>
            Confirmar
          </Button>
        </form>
      )}

      {step.name === 'active' && (
        <p
          role="status"
          className="flex items-center gap-3 rounded-button bg-soft p-4 font-semibold"
        >
          <ShieldCheck aria-hidden className="size-5 shrink-0" />
          La verificación en dos pasos está activa.
        </p>
      )}
    </section>
  );
}
