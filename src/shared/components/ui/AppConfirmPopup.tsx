import type { ReactNode } from 'react';
import { AlertTriangle, HelpCircle, ShieldAlert, type LucideIcon } from 'lucide-react';
import { AppPopup } from '@/shared/components/ui/AppPopup';
import { cn } from '@/shared/utils/format';

export type ConfirmPopupTone = 'brand' | 'warning' | 'danger';

export interface AppConfirmPopupProps {
  readonly open: boolean;
  readonly title: string;
  readonly description: ReactNode;
  readonly tone?: ConfirmPopupTone;
  readonly confirmText?: string;
  readonly cancelText?: string;
  readonly confirmLoading?: boolean;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

const toneMeta: Record<ConfirmPopupTone, { readonly badge: string; readonly icon: LucideIcon }> = {
  brand: {
    badge: 'bg-brand-soft text-brand-text ring-1 ring-brand-ring',
    icon: HelpCircle,
  },
  warning: {
    badge: 'bg-status-warning-bg text-status-warning-fg ring-1 ring-status-warning-border',
    icon: AlertTriangle,
  },
  danger: {
    badge: 'bg-status-danger-bg text-status-danger-fg ring-1 ring-status-danger-border',
    icon: ShieldAlert,
  },
};

export function AppConfirmPopup({
  open,
  title,
  description,
  tone = 'brand',
  confirmText = 'Xác nhận',
  cancelText = 'Hủy',
  confirmLoading = false,
  onConfirm,
  onClose,
}: AppConfirmPopupProps) {
  const { badge, icon: Icon } = toneMeta[tone];

  return (
    <AppPopup
      open={open}
      title={title}
      onClose={onClose}
      onConfirm={onConfirm}
      confirmText={confirmText}
      cancelText={cancelText}
      confirmLoading={confirmLoading}
      danger={tone === 'danger'}
      width={440}
    >
      <div className="flex items-start gap-3.5 py-1">
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', badge)}>
          <Icon className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1 text-sm leading-relaxed text-ink-secondary">
          {description}
        </div>
      </div>
    </AppPopup>
  );
}
