'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type ComponentType } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataState } from '@/components/ui/DataState';
import { Notice } from '@/components/ui/Notice';
import { Pagination } from '@/components/ui/Pagination';
import { TextField } from '@/components/ui/TextField';
import { usePagination } from '@/lib/pagination';
import {
  errorMessage,
  type ResourceState,
} from '@/stores/create-resource-store';
import type { StoreApi, UseBoundStore } from 'zustand';

type Item = { id: string; name: string };

export type FormProps<T, Input> = {
  item?: T;
  onSubmit: (input: Input) => Promise<void>;
  onCancel: () => void;
};

type CrudPanelProps<T extends Item, Input> = {
  store: UseBoundStore<StoreApi<ResourceState<T, Input>>>;
  // Textos del recurso, p. ej. { singular: 'categoría', plural: 'categorías', feminine: true }
  singular: string;
  plural: string;
  feminine?: boolean;
  detail?: (item: T) => string;
  Form: ComponentType<FormProps<T, Input>>;
};

// Lista con búsqueda, paginación, creación, edición y borrado de un recurso del catálogo
export function CrudPanel<T extends Item, Input>({
  store,
  singular,
  plural,
  feminine = false,
  detail,
  Form,
}: CrudPanelProps<T, Input>) {
  const { items, status, error, load, create, update, remove } = store();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<T | 'new' | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    void load('');
  }, [load]);

  const visible = items.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const { page, totalPages, setPage, pageItems } = usePagination(visible);

  const done = feminine ? 'a' : 'o';
  const article = feminine ? 'La' : 'El';

  const save = async (target: T | 'new', input: Input) => {
    if (target === 'new') {
      await create(input);
    } else {
      await update(target.id, input as Partial<Input>);
    }
    setMessage(
      `${article} ${singular} se ${target === 'new' ? 'creó' : 'actualizó'}`,
    );
    setEditing(null);
  };

  const confirmDelete = async (target: T) => {
    setBusy(true);
    setActionError(null);
    try {
      await remove(target.id);
      setMessage(`${article} ${singular} se eliminó`);
    } catch (cause) {
      setActionError(errorMessage(cause));
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  };

  if (editing) {
    const heading =
      editing === 'new' ? `Nuev${done} ${singular}` : `Editar ${singular}`;
    return (
      <section
        aria-label={heading}
        className="flex flex-col gap-4 rounded-card bg-card p-5 shadow-soft"
      >
        <h2 className="text-lg font-semibold">{heading}</h2>
        <Form
          item={editing === 'new' ? undefined : editing}
          onSubmit={(input) => save(editing, input)}
          onCancel={() => setEditing(null)}
        />
      </section>
    );
  }

  return (
    <section aria-label={plural} className="flex flex-col gap-4">
      {message && <Notice message={message} />}
      {actionError && <Alert message={actionError} />}
      <Button
        onClick={() => {
          setMessage(null);
          setActionError(null);
          setEditing('new');
        }}
      >
        <Plus aria-hidden className="size-5" />
        Nuev{done} {singular}
      </Button>
      <TextField
        label={`Buscar ${singular}`}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <DataState
        status={status}
        error={error}
        isEmpty={visible.length === 0}
        emptyTitle={`No hay ${plural}`}
        emptyDescription={
          search
            ? 'Ninguna coincide con la búsqueda.'
            : `Crea ${feminine ? 'la primera' : 'el primero'}.`
        }
        onRetry={() => void load()}
      >
        <ul className="flex flex-col gap-3">
          {pageItems.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-2 rounded-card bg-card p-4 shadow-soft"
            >
              <span className="flex-1 break-words">
                <span className="block font-semibold">{item.name}</span>
                {detail && (
                  <span className="block text-sm text-muted">
                    {detail(item)}
                  </span>
                )}
              </span>
              <button
                type="button"
                aria-label={`Editar ${item.name}`}
                className="grid size-11 place-items-center rounded-full hover:bg-soft"
                onClick={() => {
                  setMessage(null);
                  setActionError(null);
                  setEditing(item);
                }}
              >
                <Pencil aria-hidden className="size-5" />
              </button>
              <button
                type="button"
                aria-label={`Eliminar ${item.name}`}
                className="grid size-11 place-items-center rounded-full text-danger hover:bg-soft"
                onClick={() => setDeleting(item)}
              >
                <Trash2 aria-hidden className="size-5" />
              </button>
            </li>
          ))}
        </ul>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </DataState>

      {deleting && (
        <ConfirmDialog
          title={`¿Eliminar ${deleting.name}?`}
          description="Esta acción no se puede deshacer."
          confirmLabel="Eliminar"
          loading={busy}
          onConfirm={() => confirmDelete(deleting)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </section>
  );
}
