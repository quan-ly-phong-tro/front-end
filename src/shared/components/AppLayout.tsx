import { useState } from 'react';
import { Button, Drawer, Tooltip } from 'antd';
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
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { API_BASE_URL } from '@/shared/api/httpClient';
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
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm ring-1 ring-teal-400/30">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 10.5L12 3.5L21 10.5V20C21 20.55 20.55 21 20 21H4C3.45 21 3 20.55 3 20V10.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M9 21V13.5H15V21"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!collapsed ? (
        <div className="min-w-0">
          <div className="truncate text-[15px] font-extrabold tracking-tight text-white">
            TrọViệt
          </div>
          <div className="truncate text-[11px] font-medium text-slate-400">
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
    <div className="flex h-full flex-col bg-[#0B1320] text-slate-200">
      <div className="flex h-16 items-center border-b border-slate-800/90 px-4">
        <BrandMark collapsed={collapsed} />
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4" aria-label="Điều hướng chính">
        {!collapsed ? (
          <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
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
                    ? 'bg-teal-600/20 text-teal-300 ring-1 ring-teal-500/35'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      'h-[18px] w-[18px] shrink-0 transition-colors',
                      isActive ? 'text-teal-300' : 'text-slate-400 group-hover:text-white',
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

      <div className="border-t border-slate-800/90 p-3">
        <div
          className={cn(
            'rounded-xl border border-slate-800 bg-[#131E32] p-3',
            collapsed ? 'flex justify-center p-2' : '',
          )}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-600/25 font-mono text-xs font-bold text-teal-300 ring-1 ring-teal-500/30">
              {account?.email.slice(0, 2).toUpperCase()}
            </div>
            {!collapsed ? (
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">
                  {account?.email}
                </div>
                <div className="truncate text-[11px] text-slate-400">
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
  const location = useLocation();
  const { endSession } = useRole();

  const { menuItems } = workspaces[role];
  const activeNav = menuItems.find((item) => item.path === location.pathname) ?? menuItems[0];

  return (
    <div className="flex min-h-screen bg-[#F4F7F6] text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 border-r border-slate-800 transition-[width] duration-200 lg:block',
          collapsed ? 'w-[74px]' : 'w-[252px]',
        )}
      >
        <SidebarContent role={role} collapsed={collapsed} />
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'}
          className="absolute top-12 -right-3 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-600 shadow-sm transition-colors hover:border-teal-500 hover:text-teal-700"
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
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-3 border-b border-slate-200/90 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở menu điều hướng"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-teal-500 hover:text-teal-700 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-slate-900">
                {activeNav?.label ?? 'TrọViệt'}
              </div>
              <div className="hidden truncate text-xs text-slate-500 sm:block">
                {activeNav?.shortHint}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Tooltip title={`Endpoint API Gateway: ${API_BASE_URL}`}>
              <div className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 md:inline-flex">
                <Server className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                <span className="font-mono">{API_BASE_URL}</span>
              </div>
            </Tooltip>
            <Button
              onClick={endSession}
              icon={<LogOut className="size-4" aria-hidden="true" />}
            >
              Đăng xuất
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
