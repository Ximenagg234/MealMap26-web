import { CircleAlert } from 'lucide-react';

export function Alert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-button border border-danger p-4 text-sm font-medium text-danger"
    >
      <CircleAlert aria-hidden className="size-5 shrink-0" />
      <p>{message}</p>
    </div>
  );
}
