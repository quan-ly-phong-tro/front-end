import { useEffect, useRef, useState } from 'react';
import { FileSignature, LogOut, ReceiptText } from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { AppFooter } from '@/shared/components/AppFooter';
import { BrandLogo } from '@/shared/components/BrandLogo';
import { ThemeSwitcher } from '@/shared/components/ThemeSwitcher';
import { AppButton, AppSearchInput } from '@/shared/components/ui';
import { useRole } from '@/shared/hooks/useRole';
import { cn } from '@/shared/utils/format';

const links = [
  { path: '/tenant/contracts', label: 'Hợp đồng của tôi', icon: FileSignature },
  { path: '/tenant/bills', label: 'Hóa đơn của tôi', icon: ReceiptText },
];

export function TenantLayout() {
  const { account, endSession } = useRole();
  const [searchValue, setSearchValue] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearch = (value: string) => {
    if (!value) {
      void navigate('/tenant/contracts');
      return;
    }
    void navigate(`/tenant/contracts?q=${encodeURIComponent(value)}`);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink-primary">
      <header className="sticky top-0 z-10 border-b border-line bg-[var(--tv-surface-header)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link
            to="/"
            aria-label="TrọViệt, trang chủ"
            className="inline-flex shrink-0 items-center gap-2.5 text-[16px] font-extrabold text-ink-primary"
          >
            <BrandLogo size="sm" />
            TrọViệt
          </Link>

          <div className="order-3 w-full md:order-2 md:max-w-sm md:flex-1">
            <AppSearchInput
              inputRef={searchInputRef}
              value={searchValue}
              onChange={setSearchValue}
              onSubmit={handleSearch}
              placeholder="Tìm hợp đồng, mã phòng..."
              aria-label="Tìm kiếm hợp đồng hoặc phòng"
              shortcutHint="⌘K"
            />
          </div>

          <div className="order-2 flex min-w-0 shrink-0 items-center gap-2.5 sm:gap-3 md:order-3">
            <span className="hidden max-w-52 truncate text-sm text-ink-secondary lg:block">
              {account?.email}
            </span>
            <ThemeSwitcher />
            <AppButton
              variant="secondary"
              onClick={endSession}
              aria-label="Đăng xuất"
              icon={<LogOut className="size-4" aria-hidden="true" />}
            >
              <span className="hidden sm:inline">Đăng xuất</span>
            </AppButton>
          </div>
        </div>
        <nav
          className="mx-auto flex max-w-6xl flex-wrap gap-x-4 px-4 sm:px-6"
          aria-label="Tài khoản người thuê"
        >
          {links.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                cn(
                  'inline-flex min-h-11 items-center gap-2 border-b-2 text-sm font-semibold transition-colors',
                  isActive
                    ? 'border-brand-text text-brand-text'
                    : 'border-transparent text-ink-secondary hover:text-brand-text',
                )
              }
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>

      <AppFooter />
    </div>
  );
}
