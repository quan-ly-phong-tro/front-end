import { Button } from 'antd';
import { FileSignature, House, LogOut, ReceiptText } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router';
import { useRole } from '@/shared/hooks/useRole';
import { cn } from '@/shared/utils/format';

const links = [
  { path: '/tenant/contracts', label: 'Hợp đồng của tôi', icon: FileSignature },
  { path: '/tenant/bills', label: 'Hóa đơn của tôi', icon: ReceiptText },
];

export function TenantLayout() {
  const { account, endSession } = useRole();

  return (
    <div className="min-h-dvh bg-canvas text-ink-primary">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link to="/" aria-label="TrọViệt, trang chủ" className="inline-flex items-center gap-2 font-extrabold">
            <House className="size-5 text-brand-700" aria-hidden="true" />
            TrọViệt
          </Link>
          <div className="flex min-w-0 items-center gap-3">
            <span className="hidden max-w-56 truncate text-sm text-ink-secondary sm:block">{account?.email}</span>
            <Button onClick={endSession} icon={<LogOut className="size-4" aria-hidden="true" />}>Đăng xuất</Button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl flex-wrap gap-x-4 px-4 sm:px-6" aria-label="Tài khoản người thuê">
          {links.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) => cn(
                'inline-flex min-h-11 items-center gap-2 border-b-2 text-sm font-semibold',
                isActive ? 'border-brand-700 text-brand-700' : 'border-transparent text-ink-secondary hover:text-brand-700',
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
