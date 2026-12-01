'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import {
  INGREDIENT_TYPE_LABELS,
  INGREDIENT_TYPES,
  type Ingredient,
} from '@/lib/catalog';
import type { FormProps } from './CrudPanel';
import { FormFooter, numberError, useFormSubmit } from './form-parts';

// Mismos límites que valida la API
const macro = z
  .number({ error: numberError })
  .min(0, 'No puede ser negativo')
  .max(900, 'Máximo 900');

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Usa al menos 2 caracteres')
    .max(80, 'Usa máximo 80 caracteres'),
  caloriesPer100g: macro,
  proteinPer100g: macro,
  carbsPer100g: macro,
  fatPer100g: macro,
  type: z.enum(INGREDIENT_TYPES),
  gramsPerUnit: z
    .number({ error: numberError })
    .positive('Debe ser mayor que 0')
    .max(5000, 'Máximo 5000')
    .nullable(),
});

type Values = z.infer<typeof schema>;

// El campo opcional vacío se envía como null
const optionalNumber = (value: unknown) =>
  value === '' || value === null ? null : Number(value);

export function IngredientForm({
  item,
  onSubmit,
  onCancel,
}: FormProps<Ingredient, Values>) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: item?.name ?? '',
      caloriesPer100g: item?.caloriesPer100g,
      proteinPer100g: item?.proteinPer100g,
      carbsPer100g: item?.carbsPer100g,
      fatPer100g: item?.fatPer100g,
      gramsPerUnit: item?.gramsPerUnit ?? null,
      // Igual que la API, un ingrediente nuevo va a la despensa
      type: item?.type ?? 'PANTRY',
    },
  });
  const { serverError, submit } = useFormSubmit(
    onSubmit,
    (values: Values) => values,
  );

  const numeric = (
    name: 'caloriesPer100g' | 'proteinPer100g' | 'carbsPer100g' | 'fatPer100g',
  ) => register(name, { valueAsNumber: true });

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
      <SelectField
        label="Tipo"
        options={INGREDIENT_TYPES.map((type) => ({
          value: type,
          label: INGREDIENT_TYPE_LABELS[type],
        }))}
        error={errors.type?.message}
        {...register('type')}
      />
      <TextField
        label="Calorías por 100 g (kcal)"
        type="number"
        step="any"
        error={errors.caloriesPer100g?.message}
        {...numeric('caloriesPer100g')}
      />
      <TextField
        label="Proteína por 100 g (g)"
        type="number"
        step="any"
        error={errors.proteinPer100g?.message}
        {...numeric('proteinPer100g')}
      />
      <TextField
        label="Carbohidratos por 100 g (g)"
        type="number"
        step="any"
        error={errors.carbsPer100g?.message}
        {...numeric('carbsPer100g')}
      />
      <TextField
        label="Grasas por 100 g (g)"
        type="number"
        step="any"
        error={errors.fatPer100g?.message}
        {...numeric('fatPer100g')}
      />
      <TextField
        label="Peso de una unidad (g), opcional"
        type="number"
        step="any"
        error={errors.gramsPerUnit?.message}
        {...register('gramsPerUnit', { setValueAs: optionalNumber })}
      />
      <FormFooter
        serverError={serverError}
        submitting={isSubmitting}
        onCancel={onCancel}
      />
    </form>
  );
}
