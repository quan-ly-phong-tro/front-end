# AGENTS.md — Quy chuẩn phát triển bắt buộc cho AI Agent (`troviet-web`)

Tài liệu này là **hợp đồng kỹ thuật bắt buộc** cho mọi AI Coding Agent khi thêm tính năng, sửa lỗi hoặc tái cấu trúc giao diện Web của hệ thống **Quản lý Nhà trọ Việt Nam (`troviet-web`)**.

---

## 1. Tech Stack & Phiên bản chuẩn

| Lớp | Công nghệ bắt buộc | Ghi chú |
| --- | --- | --- |
| Core | React 19 + TypeScript (Strict) + Vite | Không hạ cấp React, không bỏ `strict` |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) + Ant Design v5 | Đồng bộ CSS cascade layer qua `@layer theme, base, antd, components, utilities;` và `<StyleProvider layer>` |
| Icons | `lucide-react` | Thống nhất 1 bộ icon vector (`strokeWidth` 1.75–2). **Cấm dùng emoji** làm icon UI/menu/trạng thái |
| Server State | TanStack Query v5 (`@tanstack/react-query`) | Mọi lệnh gọi GET/POST/PUT/DELETE đi qua hook Query/Mutation |
| HTTP Client | Axios (`src/shared/api/httpClient.ts`) | Không tự tạo `fetch()` rời rạc hay Axios instance mới |
| Routing | React Router v7 (`react-router`) | Lazy load theo feature trong `src/app/router.tsx` |
| Date / Locale | `dayjs` (locale `vi`) + `antd/locale/vi_VN` | Ngày hiển thị chuẩn `DD/MM/YYYY` |

---

## 2. Luật TypeScript nghiêm ngặt (Zero `any`)

1. **Cấm tuyệt đối từ khóa `any`** (được cưỡng chế bởi ESLint `@typescript-eslint/no-explicit-any: "error"`).
2. Mọi giá trị chưa rõ kiểu (như lỗi trong `catch`) phải khai báo `unknown` và đi qua type guard (`src/shared/utils/error.ts`).
3. Sử dụng `import type` cho type-only imports (`@typescript-eslint/consistent-type-imports`).
4. Ưu tiên `readonly` cho toàn bộ DTO, props interface và mảng dữ liệu từ API.
5. Luôn dùng path alias `@/*` thay cho relative path nhiều cấp (`../../../`).

---

## 3. Kiến trúc thư mục (Feature-Based Architecture)

```text
src/
├── app/                 # router.tsx, providers.tsx, theme.ts
├── shared/
│   ├── api/             # httpClient.ts, types.ts (ApiResponse<T>, PaginatedResponse<T>)
│   ├── components/      # AppLayout, PageHeader, StatusBadge, MoneyText, EmptyState, SectionSkeleton, RoleSwitcher
│   ├── hooks/           # useRole, useDebounce
│   └── utils/           # format.ts (VNĐ, DD/MM/YYYY), error.ts
└── features/
    ├── dashboard/       # Tổng quan KPI, doanh thu, cảnh báo tạm trú
    ├── rooms/           # Khu trọ, sơ đồ lưới phòng, bảng giá dịch vụ
    ├── contracts/       # Hồ sơ khách thuê, tạm trú CT01, tạo & thanh lý HĐ
    └── bills/           # Chốt chỉ số điện nước hàng tháng, tính & thu hóa đơn
```

### Quy tắc ranh giới module
- Mỗi feature tự chứa: `types.ts`, `api.ts`, `hooks.ts`, `*Page.tsx` (và thư mục `components/` con nếu phức tạp).
- **Cấm import chéo nội bộ giữa các feature** (ví dụ `features/bills` không import trực tiếp component nội bộ của `features/rooms`). Thành phần dùng chung giữa từ 2 feature trở lên phải đưa vào `src/shared/`.

---

## 4. Quy chuẩn kết nối Backend Microservices (`api-gateway`)

- Gateway mặc định: `http://localhost:8080/api` (cấu hình qua `VITE_API_BASE_URL` trong `.env`).
- Mọi response từ Backend tuân theo envelope `ApiResponse<T>` (`src/shared/api/types.ts`) và được mở gói bằng `unwrapApiResponse()`.
- Request interceptor tự động đính kèm:
  - `Authorization: Bearer <token>` (nếu có trong `localStorage`).
  - `X-Active-Role`: `LANDLORD | MANAGER | TENANT` đồng bộ từ `RoleSwitcher`.
  - `X-Correlation-Id`: UUID phục vụ truy vết phân tán qua `api-gateway`.
- Khi phát triển UI trước lúc Backend sẵn sàng, sử dụng `fetchWithMockFallback()` để tự động fallback khi `VITE_ENABLE_MOCK_FALLBACK=true` và hiển thị `<DataSourceNotice />` rõ ràng — **không hardcode mock lồng vào component render**.
- Mỗi feature bắt buộc định nghĩa Query Key Factory (`dashboardKeys`, `roomsKeys`, `contractsKeys`, `billsKeys`) để invalidate cache chính xác sau mỗi mutation.

---

## 5. Quy chuẩn UI/UX (`ui-ux-pro-max` — ĐỌC TRƯỚC KHI VIẾT UI)

Trước khi tạo trang hoặc component mới, **bắt buộc đọc** [`design-system/troviet/MASTER.md`](design-system/troviet/MASTER.md).

### Nguyên tắc cốt lõi
1. **Design Tokens nhất quán**:
   - Màu chủ đạo **Trust Teal (`#0F766E`)**, Accent Blue (`#0369A1`), nền Canvas (`#F4F7F6`), Surface trắng (`#FFFFFF`) với viền `#E2E8F0`, Sidebar neo thị giác Deep Slate (`#0B1320`).
   - Tuyệt đối không dùng màu mặc định nhợt nhạt của Ant Design (`#1677ff`) hay màu random cứng theo từng màn hình.
2. **Typography & Số liệu tài chính Việt Nam**:
   - Font chữ giao diện: `Plus Jakarta Sans`.
   - Mọi số tiền VNĐ, mã phòng (`P.101`), mã hợp đồng, chỉ số công tơ điện/nước và ngày tháng **bắt buộc** dùng `font-mono tv-tabular` (hoặc component `<MoneyText />`) để căn thẳng hàng cột số.
   - Tiền tệ luôn định dạng `1.500.000 ₫` qua `formatVnd()` hoặc `<MoneyText />`.
   - Ngày tháng luôn định dạng `DD/MM/YYYY` qua `formatDate()`.
3. **Trạng thái tải, rỗng & phản hồi**:
   - Mọi màn hình tải dữ liệu phải dùng Skeleton giữ chiều cao ổn định (`SectionSkeleton.tsx`, có `aria-busy="true"`) để tránh giật bố cục (CLS).
   - Mọi danh sách trống/không khớp bộ lọc phải hiển thị `<EmptyState />` kèm hướng dẫn hành động cụ thể.
   - Trạng thái nghiệp vụ luôn dùng `<StatusBadge />` (tương phản >= 4.5:1, **luôn kèm nhãn + icon**, không bao giờ chỉ dùng chấm màu).
4. **Responsive & Accessibility**:
   - Mọi `Table` phải bọc trong `.tv-table-scroll` (`overflow-x-auto`) để không vỡ giao diện mobile (375px / 768px).
   - Icon trang trí bên cạnh chữ phải có `aria-hidden="true"`; nút chỉ có icon bắt buộc có `aria-label`.
   - Giữ nguyên `prefers-reduced-motion` trong `src/index.css` và trạng thái `:focus-visible`.

---

## 6. Checklist bắt buộc trước khi bàn giao code

Mọi thay đổi của Agent chỉ được coi là hoàn tất sau khi chạy thành công cả 3 lệnh sau không có lỗi:

```bash
npm run typecheck
npm run lint
npm run build
```
