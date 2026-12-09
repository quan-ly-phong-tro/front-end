import { useEffect, useRef, useState } from 'react';
import { Drawer, Tooltip } from 'antd';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  FileSignature,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptText,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { API_BASE_URL } from '@/shared/api/httpClient';
import { AppFooter } from '@/shared/components/AppFooter';
import { BrandLogo } from '@/shared/components/BrandLogo';
import { ThemeSwitcher } from '@/shared/components/ThemeSwitcher';
import { AppButton, AppSearchInput } from '@/shared/components/ui';
import { useRole } from '@/shared/hooks/useRole';
import { cn } from '@/shared/utils/format';

interface NavItem {
  readonly path: string;
  readonly label: string;
  readonly shortHint: string;
  readonly icon: typeof LayoutDashboard;
}

const LANDLORD_NAV: readonly NavItem[] = [
  {
    path: '/landlord',
    label: 'Tổng quan',
    shortHint: 'KPI, doanh thu & cảnh báo tạm trú',
    icon: LayoutDashboard,
  },
  {
    path: '/landlord/rooms',
    label: 'Khu trọ & Phòng',
    shortHint: 'Sơ đồ phòng & bảng giá dịch vụ',
    icon: Building2,
  },
  {
    path: '/landlord/contracts',
    label: 'Khách & Hợp đồng',
    shortHint: 'Hồ sơ người thuê, tạm trú & hợp đồng',
    icon: FileSignature,
  },
  {
    path: '/landlord/bills',
    label: 'Điện nước & Hóa đơn',
    shortHint: 'Chốt chỉ số & thu tiền hàng tháng',
    icon: ReceiptText,
  },
];

const ADMIN_NAV: readonly NavItem[] = [
  { path: '/admin', label: 'Tổng quan quản trị', shortHint: 'Tài khoản theo vai trò', icon: ShieldCheck },
];

type WorkspaceRole = 'ADMIN' | 'LANDLORD';

const workspaces = {
  ADMIN: { menuItems: ADMIN_NAV, roleLabel: 'Admin tổng', title: 'Quản trị hệ thống' },
  LANDLORD: { menuItems: LANDLORD_NAV, roleLabel: 'Chủ trọ', title: 'Vận hành nhà trọ' },
} satisfies Record<WorkspaceRole, { menuItems: readonly NavItem[]; roleLabel: string; title: string }>;

function BrandMark({ collapsed }: { readonly collapsed: boolean }) {
  return (
    <Link to="/" aria-label="TrọViệt, trang chủ" className="flex items-center gap-3 px-1">
      <BrandLogo size="md" />
      {!collapsed ? (
        <div className="min-w-0">
          <div className="truncate text-[15px] font-extrabold tracking-tight text-white">
            TrọViệt
          </div>
          <div className="truncate text-[11px] font-medium text-emerald-200/70">
            Quản lý Nhà trọ VN
          </div>
        </div>
      ) : null}
    </Link>
  );
}

interface SidebarContentProps {
  readonly role: WorkspaceRole;
  readonly collapsed: boolean;
  readonly onNavigate?: () => void;
}

function SidebarContent({ role, collapsed, onNavigate }: SidebarContentProps) {
  const { account } = useRole();
  const { menuItems, roleLabel, title } = workspaces[role];

  return (
    <div className="flex h-full flex-col bg-sidebar text-emerald-50/90">
      <div className="flex h-16 items-center border-b border-sidebar-border px-4">
        <BrandMark collapsed={collapsed} />
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4" aria-label="Điều hướng chính">
        {!collapsed ? (
          <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-200/50">
            {title}
          </div>
        ) : null}

        {menuItems.map((item) => {
          const Icon = item.icon;
          const link = (
            <NavLink
              key={item.path}
              to={item.path}
              end
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150',
                  collapsed ? 'justify-center px-2' : '',
                  isActive
                    ? 'bg-brand-700/35 text-brand-300 ring-1 ring-brand-300/35'
                    : 'text-emerald-100/80 hover:bg-sidebar-surface hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      'h-[18px] w-[18px] shrink-0 transition-colors',
                      isActive ? 'text-brand-300' : 'text-emerald-200/65 group-hover:text-white',
                    )}
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                  {!collapsed ? (
                    <span className="truncate">{item.label}</span>
                  ) : null}
                </>
              )}
            </NavLink>
          );

          if (collapsed) {
            return (
              <Tooltip key={item.path} title={item.label} placement="right">
                {link}
              </Tooltip>
            );
          }

          return link;
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div
          className={cn(
            'rounded-xl border border-sidebar-border bg-sidebar-surface p-3',
            collapsed ? 'flex justify-center p-2' : '',
          )}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-700/35 font-mono text-xs font-bold text-brand-300 ring-1 ring-brand-300/30">
              {account?.email.slice(0, 2).toUpperCase()}
            </div>
            {!collapsed ? (
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">
                  {account?.email}
                </div>
                <div className="truncate text-[11px] text-emerald-200/70">
                  {roleLabel}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AppLayout({ role }: { readonly role: WorkspaceRole }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { endSession } = useRole();

  const { menuItems } = workspaces[role];
  const activeNav = menuItems.find((item) => item.path === location.pathname) ?? menuItems[0];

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

  const handleHeaderSearch = (value: string) => {
    const targetBase =
      role === 'LANDLORD'
        ? location.pathname.startsWith('/landlord/contracts')
          ? '/landlord/contracts'
          : '/landlord/rooms'
        : '/admin';
    if (!value) {
      void navigate(targetBase);
      return;
    }
    void navigate(`${targetBase}?q=${encodeURIComponent(value)}`);
  };

  return (
    <div className="flex min-h-screen bg-canvas text-ink-primary">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 border-r border-sidebar-border transition-[width] duration-200 lg:block',
          collapsed ? 'w-[74px]' : 'w-[252px]',
        )}
      >
        <SidebarContent role={role} collapsed={collapsed} />
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'}
          className="absolute top-12 -right-3 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-secondary shadow-sm transition-colors hover:border-brand-600 hover:text-brand-text"
        >
          {collapsed ? (
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </aside>

      {/* Mobile Drawer Sidebar */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        placement="left"
        width={260}
        closable={false}
        styles={{ body: { padding: 0 } }}
      >
        <SidebarContent
          role={role}
          collapsed={false}
          onNavigate={() => setMobileMenuOpen(false)}
        />
      </Drawer>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-line bg-[var(--tv-surface-header)] px-4 py-2.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở menu điều hướng"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink-secondary transition-colors hover:border-brand-600 hover:text-brand-text lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-ink-primary">
                {activeNav?.label ?? 'TrọViệt'}
              </div>
              <div className="hidden truncate text-xs text-ink-muted sm:block">
                {activeNav?.shortHint}
              </div>
            </div>
          </div>

          <div className="order-3 w-full md:order-2 md:max-w-xs md:flex-1 lg:max-w-sm">
            <AppSearchInput
              inputRef={searchInputRef}
              value={headerQuery}
              onChange={setHeaderQuery}
              onSubmit={handleHeaderSearch}
              placeholder={
                role === 'LANDLORD'
                  ? 'Tìm mã phòng, hợp đồng, khách thuê...'
                  : 'Tìm kiếm nhanh...'
              }
              aria-label="Tìm kiếm trên thanh đầu trang"
              shortcutHint="⌘K"
            />
          </div>

          <div className="order-2 flex shrink-0 items-center gap-2.5 sm:gap-3 md:order-3">
            <Tooltip title={`Endpoint API Gateway: ${API_BASE_URL}`}>
              <div className="hidden items-center gap-1.5 rounded-full border border-line bg-surface-subtle px-2.5 py-1 text-[11px] font-medium text-ink-secondary 2xl:inline-flex">
                <Server className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
                <span className="font-mono">{API_BASE_URL}</span>
              </div>
            </Tooltip>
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
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>

        <AppFooter compact />
      </div>
    </div>
  );
}
