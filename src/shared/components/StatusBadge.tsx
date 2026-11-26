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
  success: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  info: 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]',
  warning: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  danger: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

const dotStyles: Record<StatusTone, string> = {
  success: 'bg-[#047857]',
  info: 'bg-[#0369A1]',
  warning: 'bg-[#B45309]',
  danger: 'bg-[#B91C1C]',
  neutral: 'bg-slate-500',
};

/**
 * StatusBadge tuân thủ WCAG AA (>=4.5:1) và không bao giờ chỉ dựa vào màu sắc:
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
