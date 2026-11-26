# TroViet Design System (`MASTER.md`)

> Nguồn chân lý thiết kế cho `troviet-web`, được tổng hợp và kiểm chứng theo quy trình `ui-ux-pro-max` dành riêng cho nền tảng SaaS quản lý bất động sản cho thuê tại Việt Nam.

## 1. Định hướng thẩm mỹ
- **Phong cách**: **Architectural Warm-Teal Operational Clarity** — ưu tiên độ rõ ràng của dữ liệu vận hành, độ tương phản cao, phân cấp thị giác mạch lạc, không lạm dụng gradient sặc sỡ hay hiệu ứng thừa ("AI slop").
- **Mật độ thông tin**: Dashboard Operational (`Density 7–8/10`) theo nhịp lưới `4px / 8px`.
- **Chuyển động**: Micro-interactions tinh tế (`160ms–220ms`, `cubic-bezier(0.2, 0, 0, 1)`), chỉ thay đổi màu sắc/viền/đổ bóng — không dịch chuyển bố cục gây rung lắc; tôn trọng tuyệt đối `prefers-reduced-motion`.

## 2. Bảng màu (Design Tokens)

| Vai trò | Token CSS / Antd | Mã Hex | Mục đích sử dụng |
| --- | --- | --- | --- |
| Primary Brand | `--tv-primary` / `colorPrimary` | `#0F766E` | Nút chính, đường dẫn kích hoạt, số tiền tổng |
| Primary Hover | `--tv-primary-hover` | `#0D9488` | Trạng thái hover các tương tác chính |
| Primary Soft | `--tv-primary-soft` | `#F0FDFA` | Nền nhấn nhẹ, dòng hover bảng, thẻ được chọn |
| Secondary Accent | `--tv-accent` / `colorInfo` | `#0369A1` | Phòng trống, hóa đơn đã gửi, chỉ số nước |
| Sidebar Anchor | `--tv-sidebar` | `#0B1320` | Thanh điều hướng cố định tạo neo thị giác vững |
| Canvas Background | `--tv-canvas` / `colorBgLayout` | `#F4F7F6` | Nền trang dịu mắt, tách biệt rõ với thẻ trắng |
| Surface Card | `--tv-surface` / `colorBgContainer` | `#FFFFFF` | Card, Modal, Drawer, Table |
| Primary Ink | `--tv-ink` / `colorText` | `#0F172A` | Tiêu đề, nội dung chính (tương phản > 15:1) |
| Secondary Ink | `--tv-ink-secondary` | `#475569` | Mô tả phụ, tiêu đề cột bảng (tương phản > 7:1) |
| Border Hairline | `--tv-border` | `#E2E8F0` | Viền thẻ và đường chia tinh gọn |

### Màu ngữ nghĩa trạng thái (đều đạt chuẩn WCAG AA >= 4.5:1)
- **Success (Đang thuê / Đã thanh toán / Đã đăng ký CT01)**: Chữ `#047857`, nền `#ECFDF5`, viền `#A7F3D0`.
- **Info (Phòng trống / Đã gửi hóa đơn)**: Chữ `#0369A1`, nền `#F0F9FF`, viền `#BAE6FD`.
- **Warning (Đã đặt cọc / Sắp hết hạn)**: Chữ `#B45309`, nền `#FFFBEB`, viền `#FDE68A`.
- **Danger (Quá hạn thu / Chưa khai báo tạm trú / Bảo trì)**: Chữ `#B91C1C`, nền `#FEF2F2`, viền `#FECACA`.

## 3. Typography
- **Sans UI**: `Plus Jakarta Sans` (hỗ trợ đầy đủ dấu tiếng Việt, độ nét cao ở kích cỡ nhỏ 12–14px và tiêu đề 22–28px).
- **Mono Tabular**: `JetBrains Mono` kết hợp `font-variant-numeric: tabular-nums` (`.tv-tabular`) cho:
  - Số tiền VNĐ (`1.500.000 ₫`)
  - Mã phòng (`P.101`), mã hợp đồng (`HD-2026-014`), mã hóa đơn
  - Chỉ số điện/nước (`1420 kWh`, `86 m³`) và ngày (`26/11/2026`)

## 4. Quy chuẩn Component & Trải nghiệm
- **Icons**: 100% `lucide-react` (`strokeWidth` 1.75–2). Cấm dùng emoji làm icon cấu trúc.
- **Loading & Empty States**: Không hiển thị khoảng trắng rỗng hay spinner nhấp nháy — luôn dùng `SectionSkeleton` (giữ ổn định chiều cao) và `EmptyState` có nút hành động.
- **Responsive**: Kiểm thử tại 375px (mobile Drawer + `.tv-table-scroll`), 768px, 1024px và 1440px.
