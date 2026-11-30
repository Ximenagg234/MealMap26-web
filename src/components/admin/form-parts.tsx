'use client';

import { useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { errorMessage } from '@/stores/create-resource-store';

// Envía el formulario y deja el error de la API a la vista, sin cerrar el formulario
export function useFormSubmit<Values, Input>(
  onSubmit: (input: Input) => Promise<void>,
  toInput: (values: Values) => Input,
) {
  const [serverError, setServerError] = useState<string | null>(null);

  const submit = async (values: Values) => {
    setServerError(null);
    try {
      await onSubmit(toInput(values));
    } catch (cause) {
      setServerError(errorMessage(cause));
    }
  };

  return { serverError, submit };
}

export function FormFooter({
  serverError,
  submitting,
  onCancel,
}: {
  serverError: string | null;
  submitting: boolean;
  onCancel: () => void;
}) {
  return (
    <>
      {serverError && <Alert message={serverError} />}
      <Button type="submit" loading={submitting}>
        Guardar
      </Button>
      <Button type="button" variant="secondary" onClick={onCancel}>
        Cancelar
      </Button>
    </>
  );
}

// Un campo numérico vacío llega como NaN; se muestra un mensaje en español
export const numberError = 'Escribe un número';
