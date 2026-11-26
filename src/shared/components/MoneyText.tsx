import { cn, formatVnd } from '@/shared/utils/format';

export type MoneyTone = 'default' | 'brand' | 'positive' | 'negative' | 'muted';
export type MoneySize = 'sm' | 'md' | 'lg' | 'xl';

interface MoneyTextProps {
  readonly amount: number;
  readonly compact?: boolean;
  readonly showSign?: boolean;
  readonly tone?: MoneyTone;
  readonly size?: MoneySize;
  readonly className?: string;
}

const toneClasses: Record<MoneyTone, string> = {
  default: 'text-slate-900',
  brand: 'text-teal-700',
  positive: 'text-emerald-700',
  negative: 'text-red-700',
  muted: 'text-slate-500',
};

const sizeClasses: Record<MoneySize, string> = {
  sm: 'text-xs font-medium',
  md: 'text-sm font-semibold',
  lg: 'text-lg font-bold tracking-tight',
  xl: 'text-2xl font-bold tracking-tight',
};

export function MoneyText({
  amount,
  compact = false,
  showSign = false,
  tone = 'default',
  size = 'md',
  className,
}: MoneyTextProps) {
  return (
    <span
      className={cn(
        'font-mono tv-tabular whitespace-nowrap',
        toneClasses[tone],
        sizeClasses[size],
        className,
      )}
    >
      {formatVnd(amount, { compact, showSign })}
    </span>
  );
}
