import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/format';

interface PageHeaderProps {
  readonly eyebrow?: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly meta?: ReactNode;
  readonly actions?: ReactNode;
  readonly className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  meta,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        'mb-6 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className="min-w-0 space-y-1">
        {eyebrow ? (
          <p className="m-0 text-xs font-semibold uppercase tracking-[0.08em] text-brand-text">
            {eyebrow}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="m-0 text-2xl font-extrabold tracking-tight text-ink-primary sm:text-[26px]">
            {title}
          </h1>
          {meta}
        </div>
        {subtitle ? (
          <p className="m-0 max-w-2xl text-sm text-ink-secondary">{subtitle}</p>
        ) : null}
      </div>

      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>
      ) : null}
    </header>
  );
}
