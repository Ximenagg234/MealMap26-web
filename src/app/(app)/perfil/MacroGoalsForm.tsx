'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import type { z } from 'zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { TextField } from '@/components/ui/TextField';
import { MACRO_FIELDS, type MacroGoals } from '@/lib/macros';
import { macroGoalsSchema } from '@/lib/validation';
import { errorMessage } from '@/stores/create-resource-store';
import { MacroEstimate } from './MacroEstimate';

type FormInput = z.input<typeof macroGoalsSchema>;
type FormOutput = z.output<typeof macroGoalsSchema>;

type Props = {
  goals: MacroGoals;
  onSave: (goals: FormOutput) => Promise<void>;
};

const asText = (value: number | null) => (value === null ? '' : String(value));

// Los campos se llenan con las metas guardadas; las que faltan quedan en blanco
export function MacroGoalsForm({ goals, onSave }: Props) {
  const [saved, setSaved] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(macroGoalsSchema),
    defaultValues: {
      dailyCalories: asText(goals.dailyCalories),
      dailyProtein: asText(goals.dailyProtein),
      dailyCarbs: asText(goals.dailyCarbs),
      dailyFat: asText(goals.dailyFat),
    },
  });

  // La estimación solo aparece cuando los cuatro valores escritos son válidos
  const typed = macroGoalsSchema.safeParse(useWatch({ control }));

  const submit = handleSubmit(async (values) => {
    setSaved(false);
    setServerError(null);
    try {
      await onSave(values);
      setSaved(true);
    } catch (error) {
      setServerError(errorMessage(error));
    }
  });

  // noValidate: los mensajes de error los da zod, no el navegador
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      {serverError && <Alert message={serverError} />}
      {saved && <Notice message="Guardamos tus metas." />}
      <div className="grid gap-4 sm:grid-cols-2">
        {MACRO_FIELDS.map(({ key, label }) => (
          <TextField
            key={key}
            label={label}
            inputMode="numeric"
            error={errors[key]?.message}
            {...register(key)}
          />
        ))}
      </div>
      {typed.success && <MacroEstimate goals={typed.data} />}
      <Button type="submit" loading={isSubmitting}>
        Guardar metas
      </Button>
    </form>
  );
}
