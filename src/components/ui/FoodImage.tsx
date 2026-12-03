'use client';

import { useState } from 'react';
import { imageSrc } from '@/lib/images';

type Props = {
  url?: string | null;
  className: string;
  // Lo que se muestra si no hay foto o no carga
  fallback?: React.ReactNode;
};

// Decorativa: el nombre del plato o del ingrediente siempre va escrito al lado
export function FoodImage({ url, className, fallback = null }: Props) {
  const [failed, setFailed] = useState<string | null>(null);
  if (!url || failed === url) return fallback;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- las fotos vienen de sitios externos
    <img
      src={imageSrc(url)}
      alt=""
      loading="lazy"
      onError={() => setFailed(url)}
      className={`object-cover ${className}`}
    />
  );
}
