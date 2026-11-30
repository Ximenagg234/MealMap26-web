import { ChevronLeft, ChevronRight } from 'lucide-react';

type PaginationProps = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

const arrow =
  'grid size-11 place-items-center rounded-full border border-border bg-card transition duration-200 hover:bg-soft disabled:cursor-not-allowed disabled:opacity-40';

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Paginación"
      className="flex items-center justify-center gap-4"
    >
      <button
        type="button"
        aria-label="Página anterior"
        className={arrow}
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft aria-hidden className="size-5" />
      </button>
      <p className="text-sm font-semibold" aria-live="polite">
        Página {page} de {totalPages}
      </p>
      <button
        type="button"
        aria-label="Página siguiente"
        className={arrow}
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight aria-hidden className="size-5" />
      </button>
    </nav>
  );
}
