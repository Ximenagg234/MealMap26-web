'use client';

import { Camera } from 'lucide-react';
import { useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { toUploadableJpeg } from '@/lib/images';
import { authRequest } from '@/stores/auth-store';
import { errorMessage } from '@/stores/create-resource-store';

type Props = {
  recipeId: string;
  hasPhoto: boolean;
  onUploaded: (imageUrl: string) => void;
};

export function PhotoButton({ recipeId, hasPhoto, onUploaded }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const data = await toUploadableJpeg(file);
      const saved = await authRequest<{ imageUrl: string }>(
        `/recipes/${recipeId}/photo`,
        { method: 'PUT', body: { data } },
      );
      onUploaded(saved.imageUrl);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  const label = hasPhoto ? 'Cambiar foto' : 'Subir foto';

  return (
    <div className="flex flex-col gap-2">
      <label className="flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-full border border-border bg-card px-5 font-semibold has-focus-visible:outline-2 has-focus-visible:outline-focus">
        <Camera aria-hidden className="size-5" />
        {busy ? 'Subiendo…' : label}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Se vacía para poder elegir la misma foto otra vez si falló
            event.target.value = '';
            if (file) void upload(file);
          }}
        />
      </label>
      {error && <Alert message={error} />}
    </div>
  );
}
