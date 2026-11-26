import { useMemo, useState } from 'react';
import {
  App as AntdApp,
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Table,
  type TableColumnsType,
} from 'antd';
import type { Dayjs } from 'dayjs';
import {
  CheckCircle2,
  Clock3,
  FileSignature,
  FileX2,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useContracts } from '@/features/contracts/hooks';
import type {
  ContractStatus,
  RentalContract,
  TemporaryResidenceStatus,
} from '@/features/contracts/types';
import { DataSourceNotice } from '@/shared/components/DataSourceNotice';
import { EmptyState } from '@/shared/components/EmptyState';
import { MoneyText } from '@/shared/components/MoneyText';
import { PageHeader } from '@/shared/components/PageHeader';
import { DataTableSkeleton } from '@/shared/components/SectionSkeleton';
import { StatusBadge, type StatusTone } from '@/shared/components/StatusBadge';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useRole } from '@/shared/hooks/useRole';
import { formatDate, formatPhoneVn, maskCccd } from '@/shared/utils/format';

const CONTRACT_STATUS_META: Readonly<
  Record<ContractStatus, { readonly label: string; readonly tone: StatusTone; readonly icon: typeof CheckCircle2 }>
> = {
  ACTIVE: { label: 'Đang hiệu lực', tone: 'success', icon: CheckCircle2 },
  EXPIRING_SOON: { label: 'Sắp hết hạn', tone: 'warning', icon: Clock3 },
  TERMINATED: { label: 'Đã thanh lý', tone: 'neutral', icon: FileX2 },
};

const RESIDENCE_STATUS_META: Readonly<
  Record<TemporaryResidenceStatus, { readonly label: string; readonly tone: StatusTone; readonly icon: typeof ShieldCheck }>
> = {
  REGISTERED: { label: 'Đã đăng ký CT01', tone: 'success', icon: ShieldCheck },
  PENDING: { label: 'Chưa khai báo', tone: 'danger', icon: ShieldAlert },
  EXPIRING: { label: 'Sắp hết hạn', tone: 'warning', icon: Clock3 },
};

interface CreateContractFormValues {
  readonly roomCode: string;
  readonly tenantFullName: string;
  readonly tenantPhone: string;
  readonly tenantCccd: string;
  readonly startDate: Dayjs;
  readonly durationMonths: number;
  readonly depositVnd: number;
}

const EMPTY_CONTRACTS: readonly RentalContract[] = [];

export function ContractsPage() {
  const { message } = AntdApp.useApp();
  const { canManageOperations } = useRole();
  const { data: result, isLoading } = useContracts();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ContractStatus | 'ALL'>('ALL');
  const [residenceFilter, setResidenceFilter] = useState<TemporaryResidenceStatus | 'ALL'>('ALL');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [liquidatingContract, setLiquidatingContract] = useState<RentalContract | null>(null);
  const [deductionVnd, setDeductionVnd] = useState<number>(0);
  const [form] = Form.useForm<CreateContractFormValues>();

  const debouncedSearch = useDebounce(searchTerm, 220);
  const contracts = result?.data ?? EMPTY_CONTRACTS;

  const filteredContracts = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return contracts.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) {
        return false;
      }
      if (residenceFilter !== 'ALL' && item.residenceStatus !== residenceFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.contractCode.toLowerCase().includes(query) ||
        item.roomCode.toLowerCase().includes(query) ||
        item.tenantFullName.toLowerCase().includes(query) ||
        item.tenantPhone.includes(query)
      );
    });
  }, [contracts, statusFilter, residenceFilter, debouncedSearch]);

  const metrics = useMemo(() => {
    const active = contracts.filter((c) => c.status !== 'TERMINATED');
    const pendingResidence = active.filter((c) => c.residenceStatus !== 'REGISTERED').length;
    const expiring = active.filter((c) => c.status === 'EXPIRING_SOON').length;
    const totalDeposit = active.reduce((sum, c) => sum + c.depositVnd, 0);
    return { activeCount: active.length, pendingResidence, expiring, totalDeposit };
  }, [contracts]);

  const columns: TableColumnsType<RentalContract> = [
    {
      title: 'Mã HĐ / Phòng',
      key: 'code',
      width: 170,
      render: (_, record) => (
        <div>
          <div className="font-mono text-xs font-bold text-teal-800">
            {record.contractCode}
          </div>
          <div className="mt-0.5 text-xs font-semibold text-slate-900">
            {record.roomCode}{' '}
            <span className="font-normal text-slate-500">• {record.houseName}</span>
          </div>
        </div>
      ),
    },
    {
      title: 'Khách đại diện & CCCD',
      key: 'tenant',
      width: 220,
      render: (_, record) => (
        <div>
          <div className="text-sm font-semibold text-slate-900">
            {record.tenantFullName}
          </div>
          <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-slate-500">
            <span>{formatPhoneVn(record.tenantPhone)}</span>
            <span>•</span>
            <span>{maskCccd(record.tenantCccd)}</span>
          </div>
        </div>
      ),
    },
    {
      title: 'Thời hạn thuê',
      key: 'period',
      width: 170,
      render: (_, record) => (
        <div className="font-mono text-xs text-slate-700 tv-tabular">
          <div>Từ: {formatDate(record.startDate)}</div>
          <div className="text-slate-500">Đến: {formatDate(record.endDate)}</div>
        </div>
      ),
    },
    {
      title: 'Giá thuê & Cọc',
      key: 'financials',
      align: 'right',
      width: 165,
      render: (_, record) => (
        <div className="space-y-0.5">
          <div>
            <MoneyText amount={record.monthlyRentVnd} size="md" tone="brand" />
          </div>
          <div className="text-[11px] text-slate-500">
            Cọc: <MoneyText amount={record.depositVnd} size="sm" tone="muted" />
          </div>
        </div>
      ),
    },
    {
      title: 'Tạm trú (CT01)',
      dataIndex: 'residenceStatus',
      key: 'residenceStatus',
      width: 175,
      render: (status: TemporaryResidenceStatus, record) => {
        const meta = RESIDENCE_STATUS_META[status];
        return (
          <div className="space-y-1">
            <StatusBadge label={meta.label} tone={meta.tone} icon={meta.icon} size="sm" />
            {record.residenceCode ? (
              <div className="font-mono text-[11px] text-slate-500">
                {record.residenceCode}
              </div>
            ) : null}
          </div>
        );
      },
    },
    {
      title: 'Trạng thái HĐ',
      dataIndex: 'status',
      key: 'status',
      width: 145,
      render: (status: ContractStatus) => {
        const meta = CONTRACT_STATUS_META[status];
        return <StatusBadge label={meta.label} tone={meta.tone} icon={meta.icon} size="sm" />;
      },
    },
    {
      title: 'Thao tác',
      key: 'actions',
      align: 'right',
      width: 120,
      render: (_, record) => (
        <Button
          size="small"
          disabled={!canManageOperations || record.status === 'TERMINATED'}
          onClick={() => {
            setDeductionVnd(0);
            setLiquidatingContract(record);
          }}
        >
          {record.status === 'TERMINATED' ? 'Đã đóng' : 'Thanh lý'}
        </Button>
      ),
    },
  ];

  const handleCreateContract = (values: CreateContractFormValues) => {
    message.success(
      `Đã lập nháp hợp đồng phòng ${values.roomCode} cho ${values.tenantFullName}. Kết nối POST /api/v1/contracts để lưu.`,
    );
    setCreateModalOpen(false);
    form.resetFields();
  };

  const handleConfirmLiquidation = () => {
    if (!liquidatingContract) {
      return;
    }
    const refund = Math.max(liquidatingContract.depositVnd - deductionVnd, 0);
    message.success(
      `Đã tạo biên bản thanh lý ${liquidatingContract.contractCode} (Hoàn cọc: ${refund.toLocaleString('vi-VN')} ₫).`,
    );
    setLiquidatingContract(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Hồ sơ pháp lý & cư trú"
        title="Khách thuê & Hợp đồng"
        subtitle="Quản lý danh sách hợp đồng cho thuê, đối chiếu tiền cọc, theo dõi khai báo tạm trú CT01 và thanh lý trả phòng."
        meta={<DataSourceNotice source={result?.source} />}
        actions={
          canManageOperations ? (
            <Button
              type="primary"
              icon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setCreateModalOpen(true)}
            >
              Lập hợp đồng mới
            </Button>
          ) : null
        }
      />

      {/* Summary Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="tv-card p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Hợp đồng đang hiệu lực
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tv-tabular">
            {metrics.activeCount}
          </div>
        </div>
        <div className="tv-card p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Sắp đáo hạn (30 ngày)
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-amber-700 tv-tabular">
            {metrics.expiring}
          </div>
        </div>
        <div className="tv-card p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Cần xử lý tạm trú CT01
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-red-700 tv-tabular">
            {metrics.pendingResidence}
          </div>
        </div>
        <div className="tv-card p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Tổng tiền cọc đang giữ
          </div>
          <div className="mt-2">
            <MoneyText amount={metrics.totalDeposit} size="xl" tone="brand" />
          </div>
        </div>
      </section>

      {/* Filters & Table */}
      {isLoading ? (
        <DataTableSkeleton rows={6} />
      ) : (
        <div className="tv-card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-200/80 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                allowClear
                placeholder="Tìm mã HĐ, phòng, tên khách hoặc SĐT..."
                prefix={<Search className="h-4 w-4 text-slate-400" aria-hidden="true" />}
                className="w-full sm:max-w-xs"
              />
              <Select<ContractStatus | 'ALL'>
                aria-label="Lọc trạng thái hợp đồng"
                value={statusFilter}
                onChange={setStatusFilter}
                className="w-full sm:w-44"
                options={[
                  { value: 'ALL', label: 'Tất cả hợp đồng' },
                  { value: 'ACTIVE', label: 'Đang hiệu lực' },
                  { value: 'EXPIRING_SOON', label: 'Sắp hết hạn' },
                  { value: 'TERMINATED', label: 'Đã thanh lý' },
                ]}
              />
              <Select<TemporaryResidenceStatus | 'ALL'>
                aria-label="Lọc trạng thái tạm trú"
                value={residenceFilter}
                onChange={setResidenceFilter}
                className="w-full sm:w-48"
                options={[
                  { value: 'ALL', label: 'Mọi trạng thái tạm trú' },
                  { value: 'REGISTERED', label: 'Đã đăng ký CT01' },
                  { value: 'PENDING', label: 'Chưa khai báo' },
                  { value: 'EXPIRING', label: 'Sắp hết hạn tạm trú' },
                ]}
              />
            </div>
            <span className="text-xs font-medium text-slate-500">
              {filteredContracts.length} bản ghi
            </span>
          </div>

          <div className="tv-table-scroll">
            <Table<RentalContract>
              rowKey="id"
              columns={columns}
              dataSource={[...filteredContracts]}
              pagination={{ pageSize: 8, hideOnSinglePage: true }}
              locale={{
                emptyText: (
                  <EmptyState
                    icon={FileSignature}
                    title="Không có hợp đồng phù hợp"
                    description="Thử thay đổi bộ lọc hoặc lập hợp đồng thuê phòng mới."
                    className="my-4 border-0 bg-transparent py-8"
                  />
                ),
              }}
            />
          </div>
        </div>
      )}

      {/* Create Contract Modal */}
      <Modal
        title="Lập hợp đồng thuê phòng mới"
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        onOk={() => form.submit()}
        okText="Tạo hợp đồng"
        cancelText="Hủy"
      >
        <Form<CreateContractFormValues>
          form={form}
          layout="vertical"
          onFinish={handleCreateContract}
          initialValues={{ durationMonths: 12, depositVnd: 4_000_000 }}
          className="mt-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              name="roomCode"
              label="Mã phòng trống"
              rules={[{ required: true, message: 'Vui lòng chọn mã phòng' }]}
            >
              <Select
                placeholder="Chọn phòng"
                options={[
                  { value: 'P.102', label: 'P.102 • Khu An Phú (3.800.000 ₫)' },
                  { value: 'P.209', label: 'P.209 • Bình Thạnh (3.600.000 ₫)' },
                ]}
              />
            </Form.Item>
            <Form.Item
              name="durationMonths"
              label="Thời hạn (tháng)"
              rules={[{ required: true, message: 'Nhập số tháng' }]}
            >
              <InputNumber min={3} max={36} className="w-full" />
            </Form.Item>
          </div>
          <Form.Item
            name="tenantFullName"
            label="Họ và tên khách đại diện"
            rules={[{ required: true, message: 'Nhập họ tên khách thuê' }]}
          >
            <Input placeholder="VD: Nguyễn Văn An" />
          </Form.Item>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              name="tenantPhone"
              label="Số điện thoại"
              rules={[{ required: true, message: 'Nhập số điện thoại' }]}
            >
              <Input placeholder="09xx xxx xxx" />
            </Form.Item>
            <Form.Item
              name="tenantCccd"
              label="Số CCCD gắn chip"
              rules={[{ required: true, message: 'Nhập 12 số CCCD' }]}
            >
              <Input placeholder="0790xxxxxxxx" maxLength={12} />
            </Form.Item>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              name="startDate"
              label="Ngày bắt đầu"
              rules={[{ required: true, message: 'Chọn ngày nhận phòng' }]}
            >
              <DatePicker format="DD/MM/YYYY" className="w-full" />
            </Form.Item>
            <Form.Item
              name="depositVnd"
              label="Tiền đặt cọc (VNĐ)"
              rules={[{ required: true, message: 'Nhập tiền cọc' }]}
            >
              <InputNumber
                min={0}
                step={500_000}
                className="w-full"
                formatter={(value) =>
                  `${value ?? ''}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
                }
              />
            </Form.Item>
          </div>
        </Form>
      </Modal>

      {/* Liquidation Modal */}
      <Modal
        title={
          liquidatingContract
            ? `Thanh lý hợp đồng ${liquidatingContract.contractCode}`
            : 'Thanh lý hợp đồng'
        }
        open={liquidatingContract !== null}
        onCancel={() => setLiquidatingContract(null)}
        onOk={handleConfirmLiquidation}
        okText="Xác nhận thanh lý & hoàn cọc"
        cancelText="Đóng"
      >
        {liquidatingContract ? (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Phòng / Khách thuê</span>
                <span className="font-semibold text-slate-900">
                  {liquidatingContract.roomCode} — {liquidatingContract.tenantFullName}
                </span>
              </div>
              <div className="mt-2 flex justify-between">
                <span className="text-slate-600">Tiền đặt cọc ban đầu</span>
                <MoneyText amount={liquidatingContract.depositVnd} />
              </div>
            </div>

            <div>
              <label
                htmlFor="deduction-input"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Khấu trừ phát sinh (điện nước cuối kỳ, sửa chữa hư hỏng)
              </label>
              <InputNumber
                id="deduction-input"
                min={0}
                max={liquidatingContract.depositVnd}
                step={50_000}
                value={deductionVnd}
                onChange={(val) => setDeductionVnd(val ?? 0)}
                className="w-full"
                formatter={(value) =>
                  `${value ?? ''}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
                }
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50/70 p-4">
              <span className="text-sm font-bold text-teal-900">
                Số tiền cọc hoàn trả khách
              </span>
              <MoneyText
                amount={Math.max(liquidatingContract.depositVnd - deductionVnd, 0)}
                size="lg"
                tone="brand"
              />
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
