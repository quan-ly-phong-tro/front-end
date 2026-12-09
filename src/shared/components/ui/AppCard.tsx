import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/format';

export type AppCardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface AppCardProps {
  readonly title?: ReactNode;
  readonly subtitle?: string;
  readonly extra?: ReactNode;
  readonly children: ReactNode;
  readonly interactive?: boolean;
  readonly padding?: AppCardPadding;
  readonly className?: string;
}

const paddingClasses: Record<AppCardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export function AppCard({
  title,
  subtitle,
  extra,
  children,
  interactive = false,
  padding = 'md',
  className,
}: AppCardProps) {
  return (
    <section
      className={cn(
        interactive ? 'tv-card-interactive' : 'tv-card',
        paddingClasses[padding],
        className,
      )}
    >
      {title || subtitle || extra ? (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title ? (
              <h2 className="m-0 text-base font-bold text-ink-primary">{title}</h2>
            ) : null}
            {subtitle ? (
              <p className="mt-1 mb-0 text-xs text-ink-secondary">{subtitle}</p>
            ) : null}
          </div>
          {extra ? <div className="shrink-0">{extra}</div> : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}
