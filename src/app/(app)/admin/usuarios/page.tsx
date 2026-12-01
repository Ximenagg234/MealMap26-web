'use client';

import { Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { UserRow } from '@/components/admin/UserRow';
import { Alert } from '@/components/ui/Alert';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataState } from '@/components/ui/DataState';
import { Notice } from '@/components/ui/Notice';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { TextField } from '@/components/ui/TextField';
import { ROLE_LABELS } from '@/lib/navigation';
import { usePagination } from '@/lib/pagination';
import type { UserAccount } from '@/lib/users';
import { useAuthStore } from '@/stores/auth-store';
import { errorMessage } from '@/stores/create-resource-store';
import { useUsersStore } from '@/stores/users-store';

// Con solo dos roles, cambiar el rol es pasar al otro
const otherRole = (user: UserAccount) =>
  user.role === 'ADMIN' ? 'USER' : 'ADMIN';

function UsersAdmin({ selfId }: { selfId: string }) {
  const { items, status, error, load, changeRole } = useUsersStore();
  const [search, setSearch] = useState('');
  const [changing, setChanging] = useState<UserAccount | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = items.filter((item) =>
    item.email.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const { page, totalPages, setPage, pageItems } = usePagination(visible);

  const confirmChange = async (target: UserAccount) => {
    const role = otherRole(target);
    setBusy(true);
    setMessage(null);
    setActionError(null);
    try {
      await changeRole(target.id, role);
      setMessage(
        `${target.email} ahora es ${ROLE_LABELS[role].toLowerCase()}. Verá el cambio cuando vuelva a iniciar sesión.`,
      );
    } catch (cause) {
      setActionError(errorMessage(cause));
    } finally {
      setBusy(false);
      setChanging(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Usuarios"
        description="El cambio de rol se aplica cuando la persona vuelve a iniciar sesión."
      />
      {message && <Notice message={message} />}
      {actionError && <Alert message={actionError} />}
      <TextField
        label="Buscar usuario"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <DataState
        status={status}
        error={error}
        isEmpty={visible.length === 0}
        emptyTitle="No hay usuarios"
        emptyIcon={Users}
        emptyDescription={
          search
            ? 'Ninguno coincide con la búsqueda.'
            : 'Aún no se registra nadie.'
        }
        onRetry={() => void load()}
      >
        <p className="text-sm text-muted">
          {`Mostrando ${visible.length} de ${items.length} cuentas`}
        </p>
        <ul className="flex flex-col gap-3">
          {pageItems.map((item) => (
            <UserRow
              key={item.id}
              user={item}
              isSelf={item.id === selfId}
              onChangeRole={(target) => {
                // Se limpian los avisos para no dejar a la vista el resultado de un cambio anterior
                setMessage(null);
                setActionError(null);
                setChanging(target);
              }}
            />
          ))}
        </ul>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </DataState>

      {changing && (
        <ConfirmDialog
          title={`¿Cambiar el rol de ${changing.email}?`}
          description={`Pasará de ${ROLE_LABELS[changing.role]} a ${ROLE_LABELS[otherRole(changing)]}. El cambio se aplica cuando vuelva a iniciar sesión.`}
          confirmLabel="Cambiar rol"
          loading={busy}
          onConfirm={() => void confirmChange(changing)}
          onCancel={() => setChanging(null)}
        />
      )}
    </>
  );
}

export default function UsersAdminPage() {
  const user = useAuthStore((state) => state.user);
  // RequireSession redirige al login; sin usuario no hay cuenta propia que proteger
  if (!user) return null;

  return <UsersAdmin selfId={user.id} />;
}
