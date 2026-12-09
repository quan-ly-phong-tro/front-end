import { useEffect, useMemo, useState } from 'react';
import { App as AntdApp, Button, Drawer, Form, Input, InputNumber, Modal, Segmented, Select } from 'antd';
import { useSearchParams } from 'react-router';
import {
  Building2,
  CheckCircle2,
  Droplets,
  KeyRound,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Users,
  Wrench,
  Zap,
} from 'lucide-react';
import { useRoomsOverview } from '@/features/rooms/hooks';
import type { RoomItem, RoomStatus } from '@/features/rooms/types';
import { DataSourceNotice } from '@/shared/components/DataSourceNotice';
import { EmptyState } from '@/shared/components/EmptyState';
import { MoneyText } from '@/shared/components/MoneyText';
import { PageHeader } from '@/shared/components/PageHeader';
import { RoomGridSkeleton } from '@/shared/components/SectionSkeleton';
import { StatusBadge, type StatusTone } from '@/shared/components/StatusBadge';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useRole } from '@/shared/hooks/useRole';
import { cn, formatPhoneVn } from '@/shared/utils/format';

type RoomTabView = 'GRID' | 'TARIFFS';

const ROOM_STATUS_META: Readonly<
  Record<RoomStatus, { readonly label: string; readonly tone: StatusTone; readonly icon: typeof CheckCircle2 }>
> = {
  OCCUPIED: { label: 'Đang thuê', tone: 'success', icon: CheckCircle2 },
  VACANT: { label: 'Phòng trống', tone: 'info', icon: KeyRound },
  RESERVED: { label: 'Đã đặt cọc', tone: 'warning', icon: Sparkles },
  MAINTENANCE: { label: 'Đang bảo trì', tone: 'danger', icon: Wrench },
};

interface CreateRoomFormValues {
  readonly houseId: string;
  readonly code: string;
  readonly floor: number;
  readonly areaSqm: number;
  readonly baseRentVnd: number;
}

export function RoomsPage() {
  const { message } = AntdApp.useApp();
  const { canManageOperations } = useRole();
  const { data: result, isLoading } = useRoomsOverview();

  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const [activeTab, setActiveTab] = useState<RoomTabView>('GRID');
  const [selectedHouseId, setSelectedHouseId] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<RoomStatus | 'ALL'>('ALL');
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [inspectingRoom, setInspectingRoom] = useState<RoomItem | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [form] = Form.useForm<CreateRoomFormValues>();

  useEffect(() => {
    setSearchTerm(initialQuery);
  }, [initialQuery]);

  const debouncedSearch = useDebounce(searchTerm, 220);

  const overview = result?.data;

  const filteredRooms = useMemo(() => {
    if (!overview) {
      return [];
    }
    const query = debouncedSearch.trim().toLowerCase();
    return overview.rooms.filter((room) => {
      if (selectedHouseId !== 'ALL' && room.houseId !== selectedHouseId) {
        return false;
      }
      if (statusFilter !== 'ALL' && room.status !== statusFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        room.code.toLowerCase().includes(query) ||
        room.houseName.toLowerCase().includes(query) ||
        (room.primaryTenantName?.toLowerCase().includes(query) ?? false)
      );
    });
  }, [overview, selectedHouseId, statusFilter, debouncedSearch]);

  const roomsByFloor = useMemo(() => {
    const grouped = new Map<number, RoomItem[]>();
    for (const room of filteredRooms) {
      const existing = grouped.get(room.floor);
      if (existing) {
        existing.push(room);
      } else {
        grouped.set(room.floor, [room]);
      }
    }
    return Array.from(grouped.entries()).sort(([a], [b]) => a - b);
  }, [filteredRooms]);

  const handleCreateRoom = (values: CreateRoomFormValues) => {
    message.success(
      `Đã tạo nháp phòng ${values.code} (Tầng ${values.floor}). Kết nối POST /api/v1/rooms để lưu vào Backend.`,
    );
    setCreateModalOpen(false);
    form.resetFields();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Quản lý tài sản"
        title="Khu trọ & Sơ đồ phòng"
        subtitle="Theo dõi trạng thái từng phòng theo tầng, thông tin khách thuê và bảng giá điện nước dịch vụ."
        meta={<DataSourceNotice source={result?.source} />}
        actions={
          <>
            <Segmented<RoomTabView>
              value={activeTab}
              onChange={setActiveTab}
              options={[
                { label: 'Sơ đồ phòng', value: 'GRID' },
                { label: 'Bảng giá dịch vụ', value: 'TARIFFS' },
              ]}
            />
            {canManageOperations ? (
              <Button
                type="primary"
                icon={<Plus className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setCreateModalOpen(true)}
              >
                Thêm phòng mới
              </Button>
            ) : null}
          </>
        }
      />

      {isLoading ? (
        <RoomGridSkeleton count={8} />
      ) : !overview ? (
        <EmptyState
          icon={Building2}
          title="Chưa có dữ liệu khu trọ"
          description="Hãy khởi tạo khu trọ đầu tiên để bắt đầu quản lý sơ đồ phòng và đơn giá dịch vụ."
        />
      ) : activeTab === 'TARIFFS' ? (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {overview.tariffs.map((tariff) => {
            const isElectric = tariff.code === 'ELECTRIC';
            const isWater = tariff.code === 'WATER';
            return (
              <article key={tariff.id} className="tv-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-xl ring-1',
                        isElectric
                          ? 'bg-status-warning-bg text-status-warning-fg ring-status-warning-border'
                          : isWater
                            ? 'bg-status-info-bg text-status-info-fg ring-status-info-border'
                            : 'bg-brand-soft text-brand-text ring-brand-ring',
                      )}
                    >
                      {isElectric ? (
                        <Zap className="h-5 w-5" aria-hidden="true" />
                      ) : isWater ? (
                        <Droplets className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Building2 className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>
                    <StatusBadge
                      label={tariff.billingType === 'METERED' ? 'Theo đồng hồ' : 'Định mức cố định'}
                      tone={tariff.billingType === 'METERED' ? 'info' : 'neutral'}
                      size="sm"
                    />
                  </div>
                  <h2 className="mt-4 mb-1 text-base font-bold text-ink-primary">
                    {tariff.name}
                  </h2>
                  <p className="m-0 text-xs text-ink-secondary">{tariff.note}</p>
                </div>

                <div className="mt-5 flex items-baseline justify-between border-t border-line pt-3.5">
                  <MoneyText amount={tariff.unitPriceVnd} size="lg" tone="brand" />
                  <span className="text-xs font-semibold text-ink-muted">
                    / {tariff.unitLabel}
                  </span>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <>
          {/* Boarding House Strip */}
          <section
            aria-label="Danh sách khu trọ"
            className="grid grid-cols-1 gap-3.5 md:grid-cols-3"
          >
            {overview.houses.map((house) => {
              const isSelected = selectedHouseId === house.id;
              return (
                <button
                  key={house.id}
                  type="button"
                  onClick={() =>
                    setSelectedHouseId((prev) => (prev === house.id ? 'ALL' : house.id))
                  }
                  className={cn(
                    'tv-card-interactive p-4 text-left',
                    isSelected
                      ? 'border-brand-700 bg-brand-soft ring-1 ring-brand-ring dark:border-brand-400'
                      : '',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-ink-primary">
                        {house.name}
                      </div>
                      <div className="mt-1 flex items-center gap-1 text-xs text-ink-muted">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{house.address}</span>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-surface-subtle px-2 py-1 font-mono text-xs font-bold text-ink-primary ring-1 ring-line">
                      {house.occupiedRooms}/{house.totalRooms}
                    </span>
                  </div>
                </button>
              );
            })}
          </section>

          {/* Filter Toolbar */}
          <div className="tv-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                allowClear
                placeholder="Tìm mã phòng (P.101) hoặc tên khách thuê..."
                prefix={<Search className="h-4 w-4 text-ink-muted" aria-hidden="true" />}
                className="w-full sm:max-w-xs"
              />
              <Select<RoomStatus | 'ALL'>
                aria-label="Lọc trạng thái phòng"
                value={statusFilter}
                onChange={setStatusFilter}
                className="w-full sm:w-44"
                options={[
                  { value: 'ALL', label: 'Tất cả trạng thái' },
                  { value: 'OCCUPIED', label: 'Đang thuê' },
                  { value: 'VACANT', label: 'Phòng trống' },
                  { value: 'RESERVED', label: 'Đã đặt cọc' },
                  { value: 'MAINTENANCE', label: 'Đang bảo trì' },
                ]}
              />
            </div>

            <div className="text-xs font-medium text-ink-muted">
              Hiển thị <strong className="font-mono text-ink-primary">{filteredRooms.length}</strong>{' '}
              phòng
              {selectedHouseId !== 'ALL' ? (
                <button
                  type="button"
                  onClick={() => setSelectedHouseId('ALL')}
                  className="ml-2 font-semibold text-brand-text hover:underline"
                >
                  Xem tất cả khu
                </button>
              ) : null}
            </div>
          </div>

          {/* Room Grid Grouped by Floor */}
          {roomsByFloor.length === 0 ? (
            <EmptyState
              icon={KeyRound}
              title="Không tìm thấy phòng phù hợp"
              description="Hãy xóa bộ lọc trạng thái hoặc thử tìm theo mã phòng khác."
              action={
                <Button
                  onClick={() => {
                    setSelectedHouseId('ALL');
                    setStatusFilter('ALL');
                    setSearchTerm('');
                  }}
                >
                  Đặt lại bộ lọc
                </Button>
              }
            />
          ) : (
            <div className="space-y-6">
              {roomsByFloor.map(([floor, rooms]) => (
                <section key={floor} aria-label={`Tầng ${floor}`}>
                  <div className="mb-3 flex items-center gap-2.5">
                    <h2 className="m-0 text-sm font-bold uppercase tracking-wider text-ink-secondary">
                      Tầng {floor}
                    </h2>
                    <span className="rounded-full bg-status-neutral-bg px-2 py-0.5 font-mono text-[11px] font-semibold text-status-neutral-fg">
                      {rooms.length} phòng
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {rooms.map((room) => {
                      const statusMeta = ROOM_STATUS_META[room.status];
                      return (
                        <button
                          key={room.id}
                          type="button"
                          onClick={() => setInspectingRoom(room)}
                          className="tv-card-interactive flex flex-col justify-between p-4 text-left"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="font-mono text-lg font-extrabold tracking-tight text-ink-primary">
                                  {room.code}
                                </div>
                                <div className="text-[11px] font-medium text-ink-muted">
                                  {room.areaSqm} m² • {room.houseName}
                                </div>
                              </div>
                              <StatusBadge
                                label={statusMeta.label}
                                tone={statusMeta.tone}
                                icon={statusMeta.icon}
                                size="sm"
                              />
                            </div>

                            <div className="mt-4 min-h-[42px] rounded-lg bg-surface-subtle px-3 py-2">
                              {room.primaryTenantName ? (
                                <>
                                  <div className="truncate text-xs font-semibold text-ink-primary">
                                    {room.primaryTenantName}
                                  </div>
                                  <div className="mt-0.5 flex items-center justify-between text-[11px] text-ink-muted">
                                    <span className="font-mono">
                                      {room.primaryTenantPhone
                                        ? formatPhoneVn(room.primaryTenantPhone)
                                        : '—'}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                      <Users className="h-3 w-3" aria-hidden="true" />
                                      {room.currentOccupants}/{room.maxOccupants}
                                    </span>
                                  </div>
                                </>
                              ) : (
                                <div className="flex h-full items-center text-xs text-ink-muted">
                                  {room.status === 'MAINTENANCE'
                                    ? 'Đang sửa chữa thiết bị vệ sinh'
                                    : 'Sẵn sàng đón khách thuê mới'}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                            <MoneyText amount={room.baseRentVnd} size="md" tone="brand" />
                            <div className="flex items-center gap-2.5 font-mono text-[11px] text-ink-muted">
                              <span className="inline-flex items-center gap-0.5">
                                <Zap className="h-3 w-3 text-status-warning-fg" aria-hidden="true" />
                                {room.lastElectricReading}
                              </span>
                              <span className="inline-flex items-center gap-0.5">
                                <Droplets className="h-3 w-3 text-status-info-fg" aria-hidden="true" />
                                {room.lastWaterReading}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}

      {/* Room Detail Drawer */}
      <Drawer
        title={
          inspectingRoom ? (
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-base font-extrabold text-ink-primary">
                {inspectingRoom.code}
              </span>
              <StatusBadge
                label={ROOM_STATUS_META[inspectingRoom.status].label}
                tone={ROOM_STATUS_META[inspectingRoom.status].tone}
                size="sm"
              />
            </div>
          ) : null
        }
        open={inspectingRoom !== null}
        onClose={() => setInspectingRoom(null)}
        width={440}
      >
        {inspectingRoom ? (
          <div className="space-y-5">
            <div className="rounded-xl border border-line bg-surface-subtle p-4">
              <div className="text-xs font-medium text-ink-muted">
                {inspectingRoom.houseName} • Tầng {inspectingRoom.floor}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-ink-muted">Giá thuê cơ bản</div>
                  <MoneyText amount={inspectingRoom.baseRentVnd} size="lg" tone="brand" />
                </div>
                <div>
                  <div className="text-xs text-ink-muted">Tiền cọc tiêu chuẩn</div>
                  <MoneyText amount={inspectingRoom.depositVnd} size="lg" />
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">
                Chỉ số công tơ kỳ gần nhất
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-status-warning-border bg-status-warning-bg p-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-status-warning-fg">
                    <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                    Đồng hồ điện
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold text-ink-primary">
                    {inspectingRoom.lastElectricReading} kWh
                  </div>
                </div>
                <div className="rounded-xl border border-status-info-border bg-status-info-bg p-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-status-info-fg">
                    <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                    Đồng hồ nước
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold text-ink-primary">
                    {inspectingRoom.lastWaterReading} m³
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">
                Tiện nghi trong phòng
              </h3>
              <div className="flex flex-wrap gap-2">
                {inspectingRoom.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    className="rounded-lg border border-line bg-surface-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </Drawer>

      {/* Create Room Modal */}
      <Modal
        title="Thêm phòng trọ mới"
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        onOk={() => form.submit()}
        okText="Lưu thông tin phòng"
        cancelText="Hủy"
      >
        <Form<CreateRoomFormValues>
          form={form}
          layout="vertical"
          onFinish={handleCreateRoom}
          initialValues={{
            houseId: overview?.houses[0]?.id,
            floor: 1,
            areaSqm: 24,
            baseRentVnd: 4_000_000,
          }}
          className="mt-4"
        >
          <Form.Item
            name="houseId"
            label="Thuộc khu trọ"
            rules={[{ required: true, message: 'Vui lòng chọn khu trọ' }]}
          >
            <Select
              options={overview?.houses.map((house) => ({
                value: house.id,
                label: house.name,
              }))}
            />
          </Form.Item>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              name="code"
              label="Mã phòng"
              rules={[{ required: true, message: 'Nhập mã phòng (VD: P.305)' }]}
            >
              <Input placeholder="VD: P.305" />
            </Form.Item>
            <Form.Item
              name="floor"
              label="Tầng"
              rules={[{ required: true, message: 'Nhập số tầng' }]}
            >
              <InputNumber min={1} max={20} className="w-full" />
            </Form.Item>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              name="areaSqm"
              label="Diện tích (m²)"
              rules={[{ required: true, message: 'Nhập diện tích' }]}
            >
              <InputNumber min={10} max={150} className="w-full" />
            </Form.Item>
            <Form.Item
              name="baseRentVnd"
              label="Giá thuê cơ bản (VNĐ)"
              rules={[{ required: true, message: 'Nhập giá thuê' }]}
            >
              <InputNumber
                min={500_000}
                step={100_000}
                className="w-full"
                formatter={(value) =>
                  `${value ?? ''}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
                }
              />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
