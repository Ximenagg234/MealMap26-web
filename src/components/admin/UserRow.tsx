import { Button } from '@/components/ui/Button';
import { ROLE_LABELS } from '@/lib/navigation';
import { formatDate, type UserAccount } from '@/lib/users';

type UserRowProps = {
  user: UserAccount;
  isSelf: boolean;
  onChangeRole: (user: UserAccount) => void;
};

// Una cuenta con su rol y la acción para cambiarlo (que no aplica a la propia cuenta)
export function UserRow({ user, isSelf, onChangeRole }: UserRowProps) {
  const action =
    user.role === 'USER' ? 'Hacer administrador' : 'Quitar administrador';
  const noteId = `self-note-${user.id}`;

  return (
    <li className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-soft">
      <p className="flex flex-col gap-1 break-all">
        <span className="font-semibold">{user.email}</span>
        <span className="text-sm text-muted">
          {ROLE_LABELS[user.role]} ·{' '}
          {user.twoFAEnabled
            ? 'Verificación en dos pasos activa'
            : 'Sin verificación en dos pasos'}{' '}
          · Registro: {formatDate(user.createdAt)}
        </span>
      </p>
      <Button
        variant="secondary"
        aria-label={`${action}: ${user.email}`}
        aria-describedby={isSelf ? noteId : undefined}
        disabled={isSelf}
        onClick={() => onChangeRole(user)}
      >
        {action}
      </Button>
      {isSelf && (
        <p id={noteId} className="text-sm text-muted">
          Esta es tu cuenta: no puedes cambiar tu propio rol.
        </p>
      )}
    </li>
  );
}
