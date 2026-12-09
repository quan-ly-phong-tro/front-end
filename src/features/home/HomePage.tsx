import { House } from 'lucide-react';
import { Link } from 'react-router';
import { roleHome } from '@/app/rolePaths';
import { useRole } from '@/shared/hooks/useRole';

export function HomePage() {
  const { account } = useRole();

  return (
    <div className="min-h-dvh bg-canvas text-ink-primary">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link to="/" aria-label="TrọViệt, trang chủ" className="inline-flex items-center gap-2 font-extrabold">
            <House className="size-5 text-brand-700" aria-hidden="true" />
            TrọViệt
          </Link>
          <Link
            to={account ? roleHome[account.role] : '/login'}
            className="inline-flex min-h-11 items-center rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800"
          >
            {account ? 'Vào tài khoản' : 'Đăng nhập'}
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Tìm phòng trọ</h1>
        <p className="mt-3 text-ink-secondary">Tính năng tìm phòng đang được chuẩn bị.</p>
      </main>
    </div>
  );
}
