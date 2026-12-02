'use client';

import { useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import {
  ALLERGEN_EMOJI,
  ALLERGEN_LABELS,
  ALLERGENS,
  type Allergen,
  type Diet,
} from '@/lib/catalog';
import { DIET_CHOICES, type PreferencesInput } from '@/lib/preferences';
import { errorMessage } from '@/stores/create-resource-store';

type Props = {
  initial: PreferencesInput;
  submitLabel: string;
  onSubmit: (input: PreferencesInput) => Promise<void>;
  // Para la bienvenida: guardar sin ninguna restricción
  skipLabel?: string;
};

const chip =
  'flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium transition duration-200 has-checked:border-focus has-checked:bg-soft has-focus-visible:outline-2 has-focus-visible:outline-focus';

// Dieta y alérgenos, con tarjetas que se tocan (igual que los ingredientes de la nevera)
export function PreferencesForm({
  initial,
  submitLabel,
  onSubmit,
  skipLabel,
}: Props) {
  const [diet, setDiet] = useState<Diet>(initial.dietPreference);
  const [allergens, setAllergens] = useState<Allergen[]>(
    initial.avoidedAllergens,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (allergen: Allergen) =>
    setAllergens((current) =>
      current.includes(allergen)
        ? current.filter((item) => item !== allergen)
        : [...current, allergen],
    );

  const send = async (input: PreferencesInput) => {
    setBusy(true);
    setError(null);
    try {
      await onSubmit(input);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void send({ dietPreference: diet, avoidedAllergens: allergens });
      }}
      className="flex flex-col gap-6"
    >
      {error && <Alert message={error} />}

      <fieldset className="flex flex-col gap-3">
        <legend className="font-semibold">¿Sigues alguna dieta?</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {DIET_CHOICES.map((choice) => (
            <label
              key={choice.value}
              className="flex cursor-pointer flex-col gap-1 rounded-card border border-border bg-card p-4 transition duration-200 has-checked:border-focus has-checked:bg-soft has-focus-visible:outline-2 has-focus-visible:outline-focus"
            >
              <input
                type="radio"
                name="diet"
                value={choice.value}
                checked={diet === choice.value}
                onChange={() => setDiet(choice.value)}
                className="sr-only"
              />
              <span aria-hidden className="text-2xl">
                {choice.emoji}
              </span>
              <span className="font-semibold">{choice.title}</span>
              <span className="text-sm text-muted">{choice.description}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="font-semibold">
          ¿Evitas algún alérgeno o ingrediente?
        </legend>
        <div className="flex flex-wrap gap-2">
          {ALLERGENS.map((allergen) => (
            <label key={allergen} className={chip}>
              <input
                type="checkbox"
                checked={allergens.includes(allergen)}
                onChange={() => toggle(allergen)}
                className="sr-only"
              />
              <span aria-hidden>{ALLERGEN_EMOJI[allergen]}</span>
              {ALLERGEN_LABELS[allergen]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <Button type="submit" loading={busy}>
          {submitLabel}
        </Button>
        {skipLabel && (
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={() =>
              void send({ dietPreference: 'OMNIVORE', avoidedAllergens: [] })
            }
          >
            {skipLabel}
          </Button>
        )}
      </div>
    </form>
  );
}
