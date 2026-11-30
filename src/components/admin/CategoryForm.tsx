'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { TextField } from '@/components/ui/TextField';
import type { Category } from '@/lib/catalog';
import type { FormProps } from './CrudPanel';
import { FormFooter, useFormSubmit } from './form-parts';

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Usa al menos 2 caracteres')
    .max(60, 'Usa máximo 60 caracteres'),
});

type Values = z.infer<typeof schema>;

export function CategoryForm({
  item,
  onSubmit,
  onCancel,
}: FormProps<Category, Values>) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: item?.name ?? '' },
  });
  const { serverError, submit } = useFormSubmit(
    onSubmit,
    (values: Values) => values,
  );

  return (
    <form
      onSubmit={handleSubmit(submit)}
      noValidate
      className="flex flex-col gap-4"
    >
      <TextField
        label="Nombre"
        error={errors.name?.message}
        {...register('name')}
      />
      <FormFooter
        serverError={serverError}
        submitting={isSubmitting}
        onCancel={onCancel}
      />
    </form>
  );
}
