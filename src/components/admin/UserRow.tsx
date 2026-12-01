import { ShieldCheck, ShieldOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ROLE_LABELS } from '@/lib/navigation';
import { formatDate, type UserAccount } from '@/lib/users';

type UserRowProps = {
  user: UserAccount;
  isSelf: boolean;
  onChangeRole: (user: UserAccount) => void;
};

// Una cuenta con su inicial, su rol y la acción para cambiarlo (que no aplica a la propia cuenta)
export function UserRow({ user, isSelf, onChangeRole }: UserRowProps) {
  const action =
    user.role === 'USER' ? 'Hacer administrador' : 'Quitar administrador';
  const noteId = `self-note-${user.id}`;
  const TwoFactorIcon = user.twoFAEnabled ? ShieldCheck : ShieldOff;

  return (
    <li className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-soft md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {/* La inicial es decoración: el correo ya está escrito al lado */}
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-full bg-soft font-bold uppercase"
        >
          {user.email[0]}
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-semibold break-all">{user.email}</span>
            {isSelf && (
              <span className="rounded-full border border-border px-2 py-0.5 text-xs font-semibold">
                Tú
              </span>
            )}
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${user.role === 'ADMIN' ? 'bg-primary text-on-primary' : 'bg-soft text-text'}`}
            >
              {ROLE_LABELS[user.role]}
            </span>
            <span
              title="Verificación en dos pasos"
              className="flex items-center gap-1"
            >
              <TwoFactorIcon aria-hidden className="size-4" />
              {user.twoFAEnabled ? '2FA activo' : 'Sin 2FA'}
            </span>
            <span>Registro: {formatDate(user.createdAt)}</span>
          </p>
        </div>
      </div>
      <div className="md:w-56 md:shrink-0">
        {/* La lista repite la misma acción en cada fila: el nombre accesible dice a quién afecta */}
        <Button
          variant="secondary"
          aria-label={`${action}: ${user.email}`}
          aria-describedby={isSelf ? noteId : undefined}
          disabled={isSelf}
          onClick={() => onChangeRole(user)}
        >
          {action}
        </Button>
      </div>
      {isSelf && (
        <span id={noteId} className="sr-only">
          Esta es tu cuenta: no puedes cambiar tu propio rol.
        </span>
      )}
    </li>
  );
}
