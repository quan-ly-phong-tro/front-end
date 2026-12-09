import type { MouseEvent } from 'react';
import { Tooltip } from 'antd';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/shared/hooks/useTheme';
import { cn } from '@/shared/utils/format';

interface ThemeSwitcherProps {
  readonly className?: string;
}

export function ThemeSwitcher({ className }: ThemeSwitcherProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';

  const handleToggle = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <Tooltip title={label} mouseEnterDelay={0.35}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label={label}
        aria-pressed={isDark}
        className={cn(
          'inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] border border-line bg-surface-subtle text-ink-primary transition-colors duration-150 hover:border-brand-600 hover:bg-brand-soft hover:text-brand-text',
          className,
        )}
      >
        {isDark ? (
          <Sun className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
        ) : (
          <Moon className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
        )}
      </button>
    </Tooltip>
  );
}
