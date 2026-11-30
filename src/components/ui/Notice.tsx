import { CircleCheck } from 'lucide-react';

// Confirmación de una acción que salió bien; se anuncia sin interrumpir
export function Notice({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-button border border-focus bg-soft p-4 text-sm font-medium"
    >
      <CircleCheck aria-hidden className="size-5 shrink-0" />
      <p>{message}</p>
    </div>
  );
}
