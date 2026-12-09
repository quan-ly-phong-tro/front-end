import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { roleHome } from '@/app/rolePaths';
import { AppFooter } from '@/shared/components/AppFooter';
import { BrandLogo } from '@/shared/components/BrandLogo';
import { ThemeSwitcher } from '@/shared/components/ThemeSwitcher';
import { AppButton, AppNotice, AppSearchInput } from '@/shared/components/ui';
import { useRole } from '@/shared/hooks/useRole';

export function HomePage() {
  const { account } = useRole();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeQuery = searchParams.get('q') ?? '';
  const [searchValue, setSearchValue] = useState(activeQuery);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSearchValue(activeQuery);
  }, [activeQuery]);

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

  const handleSearchSubmit = (value: string) => {
    if (value) {
      setSearchParams({ q: value });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink-primary">
      <header className="sticky top-0 z-10 border-b border-line bg-[var(--tv-surface-header)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <Link
            to="/"
            aria-label="TrọViệt, trang chủ"
            className="inline-flex shrink-0 items-center gap-2.5 text-[16px] font-extrabold text-ink-primary"
          >
            <BrandLogo size="sm" />
            TrọViệt
          </Link>

          <div className="order-3 w-full md:order-2 md:max-w-md md:flex-1">
            <AppSearchInput
              inputRef={searchInputRef}
              value={searchValue}
              onChange={setSearchValue}
              onSubmit={handleSearchSubmit}
              placeholder="Tìm phòng trọ theo khu vực, tên đường..."
              aria-label="Tìm kiếm phòng trọ"
              shortcutHint="⌘K"
            />
          </div>

          <div className="order-2 flex shrink-0 items-center gap-2.5 sm:gap-3 md:order-3">
            <ThemeSwitcher />
            <Link
              to={account ? roleHome[account.role] : '/login'}
              className="inline-flex h-[38px] items-center rounded-[10px] bg-brand-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-700"
            >
              {account ? 'Vào tài khoản' : 'Đăng nhập'}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-16 sm:px-8 sm:py-24">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Tìm phòng trọ</h1>
        <p className="mt-3 text-ink-secondary">Tính năng tìm phòng đang được chuẩn bị.</p>

        {activeQuery ? (
          <AppNotice
            tone="info"
            title={`Đang tìm kiếm: "${activeQuery}"`}
            description="Dữ liệu tin đăng phòng trọ đang được kết nối. Bạn có thể xóa từ khóa để quay lại trang chủ."
            className="mt-6 max-w-xl"
            action={
              <AppButton
                size="sm"
                variant="secondary"
                onClick={() => handleSearchSubmit('')}
              >
                Xóa từ khóa
              </AppButton>
            }
          />
        ) : null}
      </main>

      <AppFooter />
    </div>
  );
}
