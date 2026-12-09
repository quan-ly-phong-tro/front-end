import type { LucideIcon } from 'lucide-react';
import { cn } from '@/shared/utils/format';

export type StatusTone = 'success' | 'info' | 'warning' | 'danger' | 'neutral';

interface StatusBadgeProps {
  readonly label: string;
  readonly tone: StatusTone;
  readonly icon?: LucideIcon;
  readonly size?: 'sm' | 'md';
  readonly className?: string;
}

const toneStyles: Record<StatusTone, string> = {
  success: 'bg-status-success-bg text-status-success-fg border-status-success-border',
  info: 'bg-status-info-bg text-status-info-fg border-status-info-border',
  warning: 'bg-status-warning-bg text-status-warning-fg border-status-warning-border',
  danger: 'bg-status-danger-bg text-status-danger-fg border-status-danger-border',
  neutral: 'bg-status-neutral-bg text-status-neutral-fg border-status-neutral-border',
};

const dotStyles: Record<StatusTone, string> = {
  success: 'bg-status-success-fg',
  info: 'bg-status-info-fg',
  warning: 'bg-status-warning-fg',
  danger: 'bg-status-danger-fg',
  neutral: 'bg-status-neutral-fg',
};

/**
 * StatusBadge tuân thủ WCAG AA (>=4.5:1) trên cả giao diện sáng và tối,
 * luôn hiển thị nhãn tiếng Việt rõ ràng kèm icon Lucide hoặc dot indicator.
 */
export function StatusBadge({
  label,
  tone,
  icon: Icon,
  size = 'md',
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap leading-none',
        size === 'sm' ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs',
        toneStyles[tone],
        className,
      )}
    >
      {Icon ? (
        <Icon className={size === 'sm' ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} strokeWidth={2} aria-hidden="true" />
      ) : (
        <span
          className={cn('h-1.5 w-1.5 shrink-0 rounded-full', dotStyles[tone])}
          aria-hidden="true"
        />
      )}
      <span>{label}</span>
    </span>
  );
}
