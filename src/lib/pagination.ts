import { useState } from 'react';

export const PAGE_SIZE = 6;

// La API entrega los listados completos, así que se paginan en el cliente
export function usePagination<T>(items: T[], pageSize = PAGE_SIZE) {
  const [requested, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  // Si la lista se acorta (filtro o borrado) la página se ajusta sola
  const page = Math.min(requested, totalPages);
  const start = (page - 1) * pageSize;

  return {
    page,
    totalPages,
    setPage,
    pageItems: items.slice(start, start + pageSize),
  };
}
