'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import {
  UNITS,
  type RecipeDetail,
  type RecipeInput,
  type RecipeSummary,
  type Unit,
} from '@/lib/catalog';
import {
  useCategoriesStore,
  useIngredientsStore,
} from '@/stores/catalog-stores';
import { authRequest } from '@/stores/auth-store';
import { errorMessage } from '@/stores/create-resource-store';
import { IMAGE_URL_PATTERN } from '@/lib/images';
import type { FormProps } from './CrudPanel';
import { FormFooter, numberError, useFormSubmit } from './form-parts';

const line = z.object({
  ingredientId: z.string().min(1, 'Elige un ingrediente'),
  quantity: z
    .number({ error: numberError })
    .positive('Debe ser mayor que 0')
    .max(99999, 'Máximo 99999'),
  unit: z.enum(UNITS),
});

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Usa al menos 2 caracteres')
    .max(120, 'Usa máximo 120 caracteres'),
  description: z.string().trim().max(1000, 'Usa máximo 1000 caracteres'),
  instructions: z.string().trim().max(8000, 'Usa máximo 8000 caracteres'),
  imageUrl: z
    .string()
    .trim()
    .max(1000, 'Usa máximo 1000 caracteres')
    .regex(IMAGE_URL_PATTERN, 'Debe empezar por https://'),
  prepTimeMinutes: z
    .number({ error: numberError })
    .int('Usa un número entero')
    .min(1, 'Mínimo 1 minuto')
    .max(600, 'Máximo 600 minutos'),
  servingSize: z
    .number({ error: numberError })
    .int('Usa un número entero')
    .min(1, 'Mínimo 1 porción')
    .max(50, 'Máximo 50 porciones'),
  categoryId: z.string().min(1, 'Elige una categoría'),
  ingredients: z
    .array(line)
    .min(1, 'Agrega al menos un ingrediente')
    .refine(
      (lines) =>
        new Set(lines.map((l) => l.ingredientId)).size === lines.length,
      'Un ingrediente no puede repetirse',
    ),
});

type Values = z.infer<typeof schema>;

const toInput = (values: Values): RecipeInput => ({
  ...values,
  description: values.description || null,
  instructions: values.instructions || null,
  imageUrl: values.imageUrl || null,
});

const emptyLine = { ingredientId: '', quantity: 100, unit: 'g' as Unit };

// El detalle de la receta trae los ingredientes; la lista no, así que al editar se piden aparte
export function RecipeForm({
  item,
  onSubmit,
  onCancel,
}: FormProps<RecipeSummary, RecipeInput>) {
  const categories = useCategoriesStore((state) => state.items);
  const loadCategories = useCategoriesStore((state) => state.load);
  const ingredients = useIngredientsStore((state) => state.items);
  const loadIngredients = useIngredientsStore((state) => state.load);

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: item?.name ?? '',
      description: item?.description ?? '',
      instructions: '',
      imageUrl: item?.imageUrl ?? '',
      prepTimeMinutes: item?.prepTimeMinutes,
      servingSize: item?.servingSize,
      categoryId: item?.category.id ?? '',
      ingredients: [emptyLine],
    },
  });
  const [loadError, setLoadError] = useState<string | null>(null);
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'ingredients',
  });
  const { serverError, submit } = useFormSubmit(onSubmit, toInput);

  useEffect(() => {
    void loadCategories('');
    void loadIngredients('');
  }, [loadCategories, loadIngredients]);

  const itemId = item?.id;
  useEffect(() => {
    if (!itemId) return;
    authRequest<RecipeDetail>(`/recipes/${itemId}`)
      .then(({ ingredients: lines, instructions }) => {
        setValue('instructions', instructions ?? '');
        replace(
          lines.map(({ ingredientId, quantity, unit }) => ({
            ingredientId,
            quantity,
            unit,
          })),
        );
      })
      .catch((cause) => setLoadError(errorMessage(cause)));
  }, [itemId, replace, setValue]);

  const ingredientOptions = ingredients.map(({ id, name }) => ({
    value: id,
    label: name,
  }));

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
      <TextField
        label="Descripción, opcional"
        error={errors.description?.message}
        {...register('description')}
      />
      <TextField
        label="Foto (dirección https), opcional"
        type="url"
        error={errors.imageUrl?.message}
        {...register('imageUrl')}
      />
      <div className="flex flex-col gap-2">
        <label htmlFor="instructions" className="text-sm font-semibold">
          Paso a paso, opcional (un paso por línea)
        </label>
        <textarea
          id="instructions"
          rows={6}
          className="rounded-button border border-border bg-card p-4 text-base text-text"
          {...register('instructions')}
        />
        {errors.instructions && (
          <p className="text-sm font-medium text-danger">
            {errors.instructions.message}
          </p>
        )}
      </div>
      <SelectField
        label="Categoría"
        placeholder="Elige una categoría"
        options={categories.map(({ id, name }) => ({ value: id, label: name }))}
        error={errors.categoryId?.message}
        {...register('categoryId')}
      />
      <TextField
        label="Tiempo de preparación (min)"
        type="number"
        error={errors.prepTimeMinutes?.message}
        {...register('prepTimeMinutes', { valueAsNumber: true })}
      />
      <TextField
        label="Porciones que rinde"
        type="number"
        error={errors.servingSize?.message}
        {...register('servingSize', { valueAsNumber: true })}
      />

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 font-semibold">Ingredientes</legend>
        {loadError && <Alert message={loadError} />}
        {errors.ingredients?.root?.message && (
          <p role="alert" className="text-sm font-medium text-danger">
            {errors.ingredients.root.message}
          </p>
        )}
        {fields.map((field, index) => (
          <div
            key={field.id}
            className="flex flex-col gap-3 rounded-button border border-border p-3"
          >
            <SelectField
              label={`Ingrediente ${index + 1}`}
              placeholder="Elige un ingrediente"
              options={ingredientOptions}
              error={errors.ingredients?.[index]?.ingredientId?.message}
              {...register(`ingredients.${index}.ingredientId`)}
            />
            <TextField
              label={`Cantidad ${index + 1}`}
              type="number"
              step="any"
              error={errors.ingredients?.[index]?.quantity?.message}
              {...register(`ingredients.${index}.quantity`, {
                valueAsNumber: true,
              })}
            />
            <SelectField
              label={`Unidad ${index + 1}`}
              options={UNITS.map((unit) => ({ value: unit, label: unit }))}
              {...register(`ingredients.${index}.unit`)}
            />
            {fields.length > 1 && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => remove(index)}
              >
                <Trash2 aria-hidden className="size-5" />
                Quitar ingrediente {index + 1}
              </Button>
            )}
          </div>
        ))}
        <Button
          type="button"
          variant="secondary"
          onClick={() => append(emptyLine)}
        >
          <Plus aria-hidden className="size-5" />
          Agregar ingrediente
        </Button>
      </fieldset>

      <FormFooter
        serverError={serverError}
        submitting={isSubmitting}
        onCancel={onCancel}
      />
    </form>
  );
}
