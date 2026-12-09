# TroViet Design System (`MASTER.md`)

> Nguồn chân lý thiết kế cho `troviet-web`, đồng bộ theo nhận diện logo xanh lá TrọViệt (`src/assets/logo.png`) với hỗ trợ đầy đủ chế độ Sáng và Tối.

## 1. Định hướng thẩm mỹ
- **Phong cách**: **Logo-Matched Emerald Operational Clarity** — ưu tiên độ rõ ràng của dữ liệu vận hành, độ tương phản cao đạt chuẩn WCAG AA, sử dụng sắc xanh lá `#02794E` kết hợp điểm nhấn bạc hà `#8FEAB9` lấy trực tiếp từ logo.
- **Chế độ giao diện**: Hỗ trợ chuyển đổi `Sáng` (`light`) và `Tối` (`dark`) bằng 1 nút bấm duy nhất với hiệu ứng thu gọn hình tròn (`View Transitions API`) hướng về tâm nút bấm, lưu trong `localStorage` (`troviet-theme`).
- **Mật độ thông tin**: Dashboard Operational (`Density 7–8/10`) theo nhịp lưới `4px / 8px`.
- **Chuyển động**: Micro-interactions tinh tế (`160ms–220ms`, `cubic-bezier(0.2, 0, 0, 1)`), tôn trọng tuyệt đối `prefers-reduced-motion`.

## 2. Bảng màu (Design Tokens)

| Vai trò | Token CSS / Antd | Chế độ Sáng | Chế độ Tối | Mục đích sử dụng |
| --- | --- | --- | --- | --- |
| Primary Brand | `--tv-primary` / `colorPrimary` | `#02794E` | `#058A59` | Nút chính, hành động chính, nhận diện thương hiệu |
| Primary Emphasis | `--tv-primary-emphasis` | `#02794E` | `#6FE8AE` | Nhãn thương hiệu, đường dẫn kích hoạt, số tiền nổi bật |
| Logo Mint Accent | `--tv-mint` | `#8FEAB9` | `#8FEAB9` | Viền nhấn, điểm nhấn phụ đồng bộ cửa sổ xanh nhạt của logo |
| Primary Soft | `--tv-primary-soft` | `#ECFDF4` | `rgba(5, 138, 89, 0.16)` | Nền nhấn nhẹ, dòng hover bảng, thẻ được chọn |
| Secondary Accent | `--tv-accent` / `colorInfo` | `#0369A1` | `#38BDF8` | Phòng trống, hóa đơn đã gửi, chỉ số nước |
| Sidebar Anchor | `--tv-sidebar` | `#0A1712` | `#070E0B` | Thanh điều hướng cố định tạo neo thị giác vững |
| Canvas Background | `--tv-canvas` / `colorBgLayout` | `#F4F8F6` | `#09110E` | Nền trang dịu mắt, tách biệt rõ với thẻ |
| Surface Card | `--tv-surface` / `colorBgContainer` | `#FFFFFF` | `#111C18` | Card, Modal, Drawer, Table |
| Primary Ink | `--tv-ink` / `colorText` | `#0F1B16` | `#EEF6F2` | Tiêu đề, nội dung chính |
| Secondary Ink | `--tv-ink-secondary` / `colorTextSecondary` | `#475B53` | `#A1B7AD` | Mô tả phụ, tiêu đề cột bảng |
| Border Hairline | `--tv-border` | `#DDE7E2` | `#22362E` | Viền thẻ và đường chia tinh gọn |

## 3. Typography (Font chữ hệ thống)
- **Sans UI**: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif` — tải tức thì, sắc nét trên macOS, Windows, Linux, iOS và Android, hỗ trợ đầy đủ dấu tiếng Việt.
- **Mono Tabular**: `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace` kết hợp `font-variant-numeric: tabular-nums` (`.tv-tabular`) cho số tiền VNĐ, mã phòng, mã hợp đồng, chỉ số điện/nước và ngày `DD/MM/YYYY`.

## 4. Quy chuẩn Component & Trải nghiệm
- **Logo**: Dùng thống nhất component `<BrandLogo />` lấy nguồn từ `src/assets/logo.png` (và làm favicon).
- **Chuyển đổi chủ đề**: Dùng `<ThemeSwitcher />` (1 nút bấm Sáng / Tối kèm hiệu ứng thu gọn về tâm nút) hiện diện trên mọi màn hình (Trang chủ, Đăng nhập, Cổng khách thuê, Bảng điều khiển chủ trọ/quản trị).
- **Icons**: 100% `lucide-react` (`strokeWidth` 1.75–2). Cấm dùng emoji làm icon cấu trúc.
- **Loading & Empty States**: Luôn dùng `SectionSkeleton` và `EmptyState` với token màu tương thích cả chế độ sáng và tối.
