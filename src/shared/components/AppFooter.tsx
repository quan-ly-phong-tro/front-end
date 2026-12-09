import { Building2, Clock3, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';
import { BrandLogo } from '@/shared/components/BrandLogo';
import { cn } from '@/shared/utils/format';

interface AppFooterProps {
  readonly compact?: boolean;
  readonly className?: string;
}

export function AppFooter({ compact = false, className }: AppFooterProps) {
  const year = new Date().getFullYear();

  if (compact) {
    return (
      <footer
        className={cn(
          'border-t border-line bg-surface/80 px-4 py-4 text-xs text-ink-muted sm:px-6 lg:px-8',
          className,
        )}
      >
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 sm:flex-row">
          <div className="inline-flex items-center gap-2 text-ink-secondary">
            <BrandLogo size="sm" className="h-6 w-6 rounded-md p-0.5" />
            <span className="font-bold text-ink-primary">TrọViệt</span>
            <span aria-hidden="true">·</span>
            <span>Nền tảng quản lý nhà trọ &amp; phòng cho thuê Việt Nam</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span>Hỗ trợ: hotro@troviet.vn</span>
            <span aria-hidden="true">·</span>
            <span>© {year} TrọViệt</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className={cn('border-t border-line bg-surface text-ink-secondary', className)}>
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Giới thiệu thương hiệu */}
          <div className="space-y-3.5 sm:col-span-2 lg:col-span-1">
            <Link
              to="/"
              aria-label="TrọViệt, trang chủ"
              className="inline-flex items-center gap-2.5 text-base font-extrabold text-ink-primary"
            >
              <BrandLogo size="sm" />
              TrọViệt
            </Link>
            <p className="m-0 text-sm leading-relaxed text-ink-secondary">
              Nền tảng kết nối tìm phòng trọ và vận hành nhà trọ minh bạch tại Việt Nam — quản lý
              sơ đồ phòng, hợp đồng tạm trú CT01 và hóa đơn điện nước trên cùng một hệ thống.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-ring bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-text">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Dữ liệu vận hành minh bạch</span>
            </div>
          </div>

          {/* Khám phá */}
          <div className="space-y-3">
            <h2 className="m-0 text-xs font-bold uppercase tracking-[0.08em] text-ink-primary">
              Khám phá
            </h2>
            <ul className="m-0 list-none space-y-2 p-0 text-sm">
              <li>
                <Link to="/" className="text-ink-secondary transition-colors hover:text-brand-text">
                  Tìm phòng trọ
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-ink-secondary transition-colors hover:text-brand-text">
                  Đăng nhập tài khoản
                </Link>
              </li>
              <li>
                <Link to="/landlord" className="text-ink-secondary transition-colors hover:text-brand-text">
                  Dành cho chủ trọ
                </Link>
              </li>
              <li>
                <Link to="/tenant/contracts" className="text-ink-secondary transition-colors hover:text-brand-text">
                  Cổng khách thuê
                </Link>
              </li>
            </ul>
          </div>

          {/* Giải pháp quản lý */}
          <div className="space-y-3">
            <h2 className="m-0 text-xs font-bold uppercase tracking-[0.08em] text-ink-primary">
              Giải pháp quản lý
            </h2>
            <ul className="m-0 list-none space-y-2 p-0 text-sm">
              <li className="flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-brand-text" aria-hidden="true" />
                <span>Sơ đồ khu trọ &amp; phòng theo tầng</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-text" aria-hidden="true" />
                <span>Hồ sơ khách thuê &amp; tạm trú CT01</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock3 className="h-3.5 w-3.5 shrink-0 text-brand-text" aria-hidden="true" />
                <span>Chốt chỉ số điện nước tự động</span>
              </li>
            </ul>
          </div>

          {/* Liên hệ & Hỗ trợ */}
          <div className="space-y-3">
            <h2 className="m-0 text-xs font-bold uppercase tracking-[0.08em] text-ink-primary">
              Liên hệ &amp; Hỗ trợ
            </h2>
            <ul className="m-0 list-none space-y-2.5 p-0 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-text" aria-hidden="true" />
                <span>TP. Hồ Chí Minh &amp; Hà Nội, Việt Nam</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-brand-text" aria-hidden="true" />
                <a
                  href="mailto:hotro@troviet.vn"
                  className="text-ink-secondary transition-colors hover:text-brand-text"
                >
                  hotro@troviet.vn
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-brand-text" aria-hidden="true" />
                <span className="font-mono tv-tabular">1900 6868</span>
                <span className="text-xs text-ink-muted">(08:00 – 21:00)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-xs text-ink-muted sm:flex-row">
          <p className="m-0">© {year} TrọViệt. Bảo lưu mọi quyền.</p>
          <p className="m-0">
            Vận hành bởi nền tảng TrọViệt — Kết nối chủ trọ &amp; người thuê Việt Nam.
          </p>
        </div>
      </div>
    </footer>
  );
}
