import { Inbox, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description: string;
  children?: ReactNode;
};

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  children,
}: EmptyStateProps) {
  return (
    <section className="animate-empty-state-in flex flex-col items-center gap-4 rounded-card border border-border bg-card p-8 text-center shadow-soft">
      <span className="grid size-16 place-items-center rounded-full bg-soft">
        <Icon aria-hidden className="size-7" />
      </span>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-muted">{description}</p>
      {children}
    </section>
  );
}
