'use client';

import { Heart } from 'lucide-react';
import { useEffect } from 'react';
import { recipeLabel } from '@/lib/recipe-name';
import { useFavoritesStore } from '@/stores/favorites-store';

type Props = { id: string; name: string; className?: string };

export function FavoriteButton({ id, name, className = '' }: Props) {
  const { ids, load, toggle } = useFavoritesStore();
  const marked = ids.includes(id);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <button
      type="button"
      aria-pressed={marked}
      aria-label={`Favorita: ${recipeLabel(name)}`}
      onClick={() => void toggle(id)}
      className={`grid size-11 place-items-center rounded-full bg-bg/80 text-text backdrop-blur ${className}`}
    >
      <Heart
        aria-hidden
        className={`size-5 ${marked ? 'fill-danger text-danger' : ''}`}
      />
    </button>
  );
}
