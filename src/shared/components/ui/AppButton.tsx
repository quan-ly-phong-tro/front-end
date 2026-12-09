import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/shared/utils/format';

export type AppButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link';
export type AppButtonSize = 'sm' | 'md' | 'lg';

export interface AppButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  readonly children?: ReactNode;
  readonly variant?: AppButtonVariant;
  readonly size?: AppButtonSize;
  readonly loading?: boolean;
  readonly block?: boolean;
  readonly icon?: ReactNode;
  readonly iconPosition?: 'start' | 'end';
}

const variantClasses: Record<AppButtonVariant, string> = {
  primary:
    'border-transparent bg-brand-700 text-white shadow-xs hover:bg-brand-800 active:bg-brand-900 dark:bg-brand-600 dark:hover:bg-brand-700',
  secondary:
    'border-line-strong bg-surface text-ink-primary shadow-2xs hover:border-brand-600 hover:bg-brand-soft hover:text-brand-text',
  ghost:
    'border-transparent bg-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary',
  danger:
    'border-transparent bg-status-danger-fg text-white shadow-xs hover:opacity-90',
  link:
    'border-transparent bg-transparent px-0 text-brand-text underline-offset-4 hover:underline',
};

const sizeClasses: Record<AppButtonSize, string> = {
  sm: 'h-[30px] rounded-lg px-2.5 text-xs gap-1.5',
  md: 'h-[38px] rounded-[10px] px-4 text-sm gap-2',
  lg: 'h-[42px] rounded-[10px] px-5 text-sm gap-2',
};

export function AppButton({
  children,
  variant = 'secondary',
  size = 'md',
  loading = false,
  block = false,
  icon,
  iconPosition = 'start',
  disabled,
  type = 'button',
  className,
  ...rest
}: AppButtonProps) {
  const isDisabled = Boolean(disabled || loading);
  const iconNode = loading ? (
    <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
  ) : (
    icon
  );

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center justify-center border font-semibold whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55',
        variantClasses[variant],
        variant === 'link' ? 'h-auto rounded-md py-1 text-sm gap-1.5' : sizeClasses[size],
        block ? 'w-full' : '',
        className,
      )}
      {...rest}
    >
      {iconPosition === 'start' && iconNode ? iconNode : null}
      {children}
      {iconPosition === 'end' && iconNode ? iconNode : null}
    </button>
  );
}
