import logoImg from '@/assets/logo.png';
import { cn } from '@/shared/utils/format';

type BrandLogoSize = 'sm' | 'md' | 'lg';

interface BrandLogoProps {
  readonly size?: BrandLogoSize;
  readonly decorative?: boolean;
  readonly className?: string;
}

const containerSizes: Record<BrandLogoSize, string> = {
  sm: 'h-8 w-8 rounded-lg p-1',
  md: 'h-9 w-9 rounded-xl p-1',
  lg: 'h-10 w-10 rounded-xl p-1.5',
};

export function BrandLogo({
  size = 'md',
  decorative = true,
  className,
}: BrandLogoProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center bg-white shadow-xs ring-1 ring-black/8 dark:bg-white/95 dark:ring-white/15',
        containerSizes[size],
        className,
      )}
    >
      <img
        src={logoImg}
        alt={decorative ? '' : 'Logo TrọViệt'}
        aria-hidden={decorative ? true : undefined}
        className="h-full w-full object-contain"
      />
    </span>
  );
}
