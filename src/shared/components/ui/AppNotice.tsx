import type { ReactNode } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/shared/utils/format';

export type AppNoticeTone = 'info' | 'success' | 'warning' | 'error';

export interface AppNoticeProps {
  readonly tone?: AppNoticeTone;
  readonly title?: string;
  readonly description: ReactNode;
  readonly action?: ReactNode;
  readonly closable?: boolean;
  readonly onClose?: () => void;
  readonly className?: string;
}

const toneConfig: Record<AppNoticeTone, { readonly container: string; readonly icon: LucideIcon }> = {
  info: {
    container: 'border-status-info-border bg-status-info-bg text-status-info-fg',
    icon: Info,
  },
  success: {
    container: 'border-status-success-border bg-status-success-bg text-status-success-fg',
    icon: CheckCircle2,
  },
  warning: {
    container: 'border-status-warning-border bg-status-warning-bg text-status-warning-fg',
    icon: AlertTriangle,
  },
  error: {
    container: 'border-status-danger-border bg-status-danger-bg text-status-danger-fg',
    icon: XCircle,
  },
};

export function AppNotice({
  tone = 'info',
  title,
  description,
  action,
  closable = false,
  onClose,
  className,
}: AppNoticeProps) {
  const { container, icon: Icon } = toneConfig[tone];
  const role = tone === 'error' || tone === 'warning' ? 'alert' : 'status';

  return (
    <div
      role={role}
      className={cn(
        'flex items-start gap-3 rounded-xl border px-4 py-3 text-sm',
        container,
        className,
      )}
    >
      <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0" strokeWidth={2} aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">
        {title ? <div className="font-bold leading-snug">{title}</div> : null}
        <div className="leading-relaxed opacity-95">{description}</div>
        {action ? <div className="pt-1.5">{action}</div> : null}
      </div>
      {closable && onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thông báo"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md opacity-75 transition-opacity hover:opacity-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
