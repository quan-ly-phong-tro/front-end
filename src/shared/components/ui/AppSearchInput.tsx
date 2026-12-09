import { useRef, type FormEvent, type InputHTMLAttributes } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/shared/utils/format';

export interface AppSearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'onSubmit' | 'size'> {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly onSubmit?: (value: string) => void;
  readonly shortcutHint?: string;
  readonly size?: 'sm' | 'md';
  readonly containerClassName?: string;
  readonly inputRef?: React.RefObject<HTMLInputElement | null>;
}

export function AppSearchInput({
  value,
  onChange,
  onSubmit,
  shortcutHint,
  size = 'md',
  placeholder = 'Tìm kiếm...',
  containerClassName,
  className,
  inputRef,
  ...rest
}: AppSearchInputProps) {
  const internalRef = useRef<HTMLInputElement | null>(null);
  const resolvedRef = inputRef ?? internalRef;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.(value.trim());
  };

  const handleClear = () => {
    onChange('');
    onSubmit?.('');
    resolvedRef.current?.focus();
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        'group relative flex items-center rounded-[10px] border border-line bg-surface-subtle transition-colors duration-150 focus-within:border-brand-600 focus-within:bg-surface focus-within:ring-2 focus-within:ring-brand-ring/50',
        size === 'sm' ? 'h-9' : 'h-[38px]',
        containerClassName,
      )}
    >
      <Search
        className="pointer-events-none ml-3 h-4 w-4 shrink-0 text-ink-muted transition-colors group-focus-within:text-brand-text"
        strokeWidth={2}
        aria-hidden="true"
      />
      <input
        ref={resolvedRef}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cn(
          'h-full w-full min-w-0 bg-transparent px-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden',
          className,
        )}
        {...rest}
      />
      {value ? (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Xóa từ khóa tìm kiếm"
          className="mr-1.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface hover:text-ink-primary"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : shortcutHint ? (
        <kbd className="pointer-events-none mr-2.5 hidden shrink-0 rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted sm:inline-block">
          {shortcutHint}
        </kbd>
      ) : null}
    </form>
  );
}
