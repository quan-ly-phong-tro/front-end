# TrọViệt Web (`troviet-web`)

Giao diện Web quản trị và vận hành cho hệ thống **Quản lý Nhà trọ Việt Nam (`TrọViệt`)**, xây dựng trên kiến trúc **Feature-Based Frontend** kết nối với hệ thống Backend Microservices thông qua `api-gateway` (`http://localhost:8080`).

## Tính năng cốt lõi

- **Tổng quan (`/`)**: Theo dõi tỷ lệ lấp đầy phòng, doanh thu dự kiến/thực thu 6 tháng, công nợ chưa thu và danh sách cảnh báo đăng ký tạm trú CT01 / VNeID.
- **Khu trọ & Sơ đồ phòng (`/rooms`)**: Quản lý nhiều khu trọ, sơ đồ lưới phòng phân tầng (tìm kiếm, lọc trạng thái, xem Drawer tiện nghi & công tơ gần nhất, thêm phòng mới) và bảng giá điện/nước/dịch vụ.
- **Khách thuê & Hợp đồng (`/contracts`)**: Quản lý hồ sơ khách thuê (che số CCCD an toàn), tình trạng tạm trú CT01, lập hợp đồng mới và tính toán hoàn trả tiền cọc khi thanh lý.
- **Điện nước & Hóa đơn (`/bills`)**: Bảng chốt chỉ số công tơ điện (`kWh`) & nước (`m³`) trực tiếp theo từng kỳ tháng, tự động tính tổng thanh toán VNĐ, phát hành hóa đơn và xác nhận thu tiền.
- **Chuyển đổi vai trò (`RoleSwitcher`)**: Hỗ trợ kiểm thử nhanh giao diện và header phân quyền `X-Active-Role` giữa **Chủ trọ (`LANDLORD`)**, **Quản lý khu (`MANAGER`)** và **Khách thuê (`TENANT`)**.

---

## Tech Stack

- **Core**: React 19, TypeScript (Strict Mode, zero `any`), Vite 6
- **UI & Styling**: Tailwind CSS v4 + Ant Design v5 (tùy biến `ConfigProvider` tokens + `@ant-design/cssinjs` Cascade Layer) + `lucide-react`
- **Data & Routing**: TanStack Query v5, Axios, React Router v7, Day.js (`vi`)
- **Container**: Multi-stage Docker (`node:22-alpine` → `nginx:1.27-alpine`) với SPA fallback và reverse proxy `/api` → `api-gateway:8080`

---

## Yêu cầu môi trường & Cài đặt nhanh (Onboarding)

### 1. Yêu cầu
- **Node.js** `>= 20.x` (khuyến nghị Node 22/24)
- **npm** `>= 10.x` (hoặc `pnpm`)
- **Docker** (tùy chọn, khi chạy cùng cụm Backend Microservices)

### 2. Khởi chạy chế độ phát triển (Local Dev)

```bash
# 1. Tạo file biến môi trường từ mẫu
cp .env.example .env

# 2. Cài đặt dependencies
npm install

# 3. Chạy dev server tại http://localhost:5173
npm run dev
```

### 3. Cấu hình kết nối `api-gateway`

Kiểm tra file `.env`:

```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_API_PROXY_TARGET=http://localhost:8080
VITE_APP_NAME=TrọViệt
VITE_ENABLE_MOCK_FALLBACK=true
```

- **Chế độ gọi trực tiếp Gateway**: Giữ `VITE_API_BASE_URL=http://localhost:8080/api` (yêu cầu `api-gateway` bật CORS cho `http://localhost:5173`).
- **Chế độ qua Vite Proxy (tránh CORS khi dev)**: Đặt `VITE_API_BASE_URL=/api` và `VITE_API_PROXY_TARGET=http://localhost:8080`.
- **Chế độ dữ liệu mẫu độc lập**: Khi Backend chưa khởi chạy, `VITE_ENABLE_MOCK_FALLBACK=true` cho phép toàn bộ giao diện hoạt động mượt với dữ liệu mẫu Việt Nam và hiển thị huy hiệu `Dữ liệu mẫu (chờ API Gateway)`. Đặt `false` ở môi trường Staging/Production.

---

## Scripts có sẵn

| Lệnh | Mô tả |
| --- | --- |
| `npm run dev` | Khởi chạy Vite Dev Server (HMR) tại cổng `5173` |
| `npm run typecheck` | Kiểm tra kiểu TypeScript nghiêm ngặt toàn dự án (`tsc -b --noEmit`) |
| `npm run lint` | Kiểm tra ESLint (bao gồm luật cấm `any` và React Hooks) |
| `npm run build` | Kiểm tra TypeScript và đóng gói production vào `dist/` |
| `npm run preview` | Xem thử bản build production tại cổng `4173` |

---

## Chạy bằng Docker & Docker Compose

### Build và chạy độc lập

```bash
docker build -t troviet-web:latest .
docker run --rm -p 3000:80 troviet-web:latest
```

### Tích hợp vào `docker-compose.yml` cùng Backend Microservices

Trong `nginx.conf`, toàn bộ request bắt đầu bằng `/api/` được reverse proxy sang `http://api-gateway:8080/api/`. Khi chạy chung mạng Docker:

```yaml
services:
  troviet-web:
    build:
      context: ./fe
      args:
        VITE_API_BASE_URL: /api
        VITE_ENABLE_MOCK_FALLBACK: "false"
    ports:
      - "3000:80"
    depends_on:
      - api-gateway
    networks:
      - troviet-net
```

Kiểm tra sức khỏe container tại `GET http://localhost:3000/healthz`.

---

## Cấu trúc thư mục

```text
troviet-web/
├── AGENTS.md                        # Quy chuẩn bắt buộc dành cho AI Agent
├── README.md                        # Hướng dẫn cài đặt & onboarding
├── design-system/troviet/MASTER.md  # Nguồn chân lý Design Tokens (ui-ux-pro-max)
├── .env.example                     # Biến môi trường mẫu
├── Dockerfile                       # Multi-stage build (Node -> Nginx)
├── nginx.conf                       # SPA fallback & proxy /api -> api-gateway:8080
└── src/
    ├── app/                         # router.tsx, providers.tsx, theme.ts
    ├── shared/
    │   ├── api/                     # httpClient.ts, types.ts
    │   ├── components/              # AppLayout, RoleSwitcher, PageHeader, StatusBadge, MoneyText...
    │   ├── hooks/                   # useRole, useDebounce
    │   └── utils/                   # format.ts (VNĐ, DD/MM/YYYY), error.ts
    └── features/
        ├── dashboard/               # Tổng quan KPI, doanh thu, cảnh báo tạm trú
        ├── rooms/                   # Khu trọ, sơ đồ phòng, bảng giá dịch vụ
        ├── contracts/               # Khách thuê, tạm trú CT01, hợp đồng & thanh lý
        └── bills/                   # Chốt chỉ số điện nước & hóa đơn hàng tháng
```
