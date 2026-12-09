import { useMemo, useState } from 'react';
import {
  App as AntdApp,
  Button,
  InputNumber,
  Select,
  Table,
  type TableColumnsType,
} from 'antd';
import {
  AlertCircle,
  CheckCircle2,
  Droplets,
  FileEdit,
  ReceiptText,
  Send,
  Wallet,
  Zap,
} from 'lucide-react';
import { useMonthlyBills } from '@/features/bills/hooks';
import {
  calculateBillTotals,
  type BillStatus,
  type MonthlyBillRecord,
} from '@/features/bills/types';
import { DataSourceNotice } from '@/shared/components/DataSourceNotice';
import { EmptyState } from '@/shared/components/EmptyState';
import { MoneyText } from '@/shared/components/MoneyText';
import { PageHeader } from '@/shared/components/PageHeader';
import { DataTableSkeleton } from '@/shared/components/SectionSkeleton';
import { StatusBadge, type StatusTone } from '@/shared/components/StatusBadge';
import { useRole } from '@/shared/hooks/useRole';
import { formatBillingPeriod, formatDate, formatVnd } from '@/shared/utils/format';

const BILL_STATUS_META: Readonly<
  Record<BillStatus, { readonly label: string; readonly tone: StatusTone; readonly icon: typeof CheckCircle2 }>
> = {
  DRAFT: { label: 'Chờ chốt số', tone: 'neutral', icon: FileEdit },
  SENT: { label: 'Đã gửi khách', tone: 'info', icon: Send },
  PAID: { label: 'Đã thanh toán', tone: 'success', icon: CheckCircle2 },
  OVERDUE: { label: 'Quá hạn thu', tone: 'danger', icon: AlertCircle },
};

const PERIOD_OPTIONS = [
  { value: '2026-11', label: 'Kỳ Tháng 11/2026' },
  { value: '2026-10', label: 'Kỳ Tháng 10/2026' },
];

interface DraftPatch {
  readonly electricNew?: number;
  readonly waterNew?: number;
  readonly status?: BillStatus;
  readonly paidAmountVnd?: number;
}

export function BillsPage() {
  const { message } = AntdApp.useApp();
  const { canManageOperations } = useRole();

  const [periodKey, setPeriodKey] = useState<string>('2026-11');
  const [statusFilter, setStatusFilter] = useState<BillStatus | 'ALL'>('ALL');
  const [patches, setPatches] = useState<Readonly<Record<string, DraftPatch>>>({});

  const [yearPart, monthPart] = periodKey.split('-');
  const year = Number(yearPart) || 2026;
  const month = Number(monthPart) || 11;

  const { data: result, isLoading } = useMonthlyBills(month, year);

  const mergedBills = useMemo<readonly MonthlyBillRecord[]>(() => {
    const raw = result?.data ?? [];
    return raw.map((bill) => {
      const patch = patches[bill.id];
      if (!patch) {
        return bill;
      }
      return {
        ...bill,
        electricNew: patch.electricNew ?? bill.electricNew,
        waterNew: patch.waterNew ?? bill.waterNew,
        status: patch.status ?? bill.status,
        paidAmountVnd: patch.paidAmountVnd ?? bill.paidAmountVnd,
      };
    });
  }, [result?.data, patches]);

  const filteredBills = useMemo(() => {
    if (statusFilter === 'ALL') {
      return mergedBills;
    }
    return mergedBills.filter((bill) => bill.status === statusFilter);
  }, [mergedBills, statusFilter]);

  const totals = useMemo(() => {
    let expected = 0;
    let collected = 0;
    let unpaidCount = 0;
    let draftCount = 0;

    for (const bill of mergedBills) {
      const calc = calculateBillTotals(bill);
      expected += calc.grandTotalVnd;
      collected += bill.paidAmountVnd;
      if (bill.status !== 'PAID') {
        unpaidCount += 1;
      }
      if (bill.status === 'DRAFT') {
        draftCount += 1;
      }
    }

    return {
      expected,
      collected,
      remaining: Math.max(expected - collected, 0),
      unpaidCount,
      draftCount,
    };
  }, [mergedBills]);

  const updateMeter = (
    billId: string,
    field: 'electricNew' | 'waterNew',
    nextValue: number | null,
  ) => {
    if (nextValue === null || !Number.isFinite(nextValue)) {
      return;
    }
    setPatches((prev) => ({
      ...prev,
      [billId]: {
        ...prev[billId],
        [field]: Math.max(0, Math.round(nextValue)),
      },
    }));
  };

  const handleMarkPaid = (bill: MonthlyBillRecord) => {
    const calc = calculateBillTotals(bill);
    setPatches((prev) => ({
      ...prev,
      [bill.id]: {
        ...prev[bill.id],
        status: 'PAID',
        paidAmountVnd: calc.grandTotalVnd,
      },
    }));
    message.success(
      `Đã ghi nhận thu ${formatVnd(calc.grandTotalVnd)} cho phòng ${bill.roomCode}.`,
    );
  };

  const handlePublishDrafts = () => {
    const draftIds = mergedBills.filter((b) => b.status === 'DRAFT').map((b) => b.id);
    if (draftIds.length === 0) {
      message.info('Tất cả hóa đơn trong kỳ đã được phát hành.');
      return;
    }

    setPatches((prev) => {
      const next: Record<string, DraftPatch> = { ...prev };
      for (const id of draftIds) {
        next[id] = { ...next[id], status: 'SENT' };
      }
      return next;
    });

    message.success(
      `Đã chốt chỉ số và phát hành ${draftIds.length} hóa đơn ${formatBillingPeriod(month, year)}.`,
    );
  };

  const columns: TableColumnsType<MonthlyBillRecord> = [
    {
      title: 'Phòng & Khách thuê',
      key: 'room',
      width: 190,
      render: (_, record) => (
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-brand-text">
              {record.roomCode}
            </span>
            <span className="text-xs text-ink-muted">{record.billCode}</span>
          </div>
          <div className="mt-0.5 text-sm font-semibold text-ink-primary">
            {record.tenantName}
          </div>
          <div className="text-[11px] text-ink-muted">{record.houseName}</div>
        </div>
      ),
    },
    {
      title: 'Tiền phòng + DV',
      key: 'rent',
      align: 'right',
      width: 145,
      render: (_, record) => (
        <div className="space-y-0.5">
          <div>
            <MoneyText amount={record.roomRentVnd} size="sm" />
          </div>
          <div className="text-[11px] text-ink-muted">
            + DV: <MoneyText amount={record.fixedServiceFeeVnd} size="sm" tone="muted" />
          </div>
        </div>
      ),
    },
    {
      title: (
        <span className="inline-flex items-center gap-1">
          <Zap className="h-3.5 w-3.5 text-status-warning-fg" aria-hidden="true" />
          Điện (kWh)
        </span>
      ),
      key: 'electric',
      width: 190,
      render: (_, record) => {
        const calc = calculateBillTotals(record);
        const editable = canManageOperations && record.status === 'DRAFT';
        return (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <span className="text-ink-muted">{record.electricOld} →</span>
              {editable ? (
                <InputNumber
                  size="small"
                  aria-label={`Chỉ số điện mới phòng ${record.roomCode}`}
                  min={record.electricOld}
                  value={record.electricNew}
                  onChange={(val) => updateMeter(record.id, 'electricNew', val)}
                  className="w-20 font-mono"
                />
              ) : (
                <span className="font-semibold text-ink-primary">{record.electricNew}</span>
              )}
            </div>
            <div className="text-[11px] text-ink-muted">
              {calc.electricUsage} kWh • <MoneyText amount={calc.electricCostVnd} size="sm" tone="muted" />
            </div>
          </div>
        );
      },
    },
    {
      title: (
        <span className="inline-flex items-center gap-1">
          <Droplets className="h-3.5 w-3.5 text-status-info-fg" aria-hidden="true" />
          Nước (m³)
        </span>
      ),
      key: 'water',
      width: 175,
      render: (_, record) => {
        const calc = calculateBillTotals(record);
        const editable = canManageOperations && record.status === 'DRAFT';
        return (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <span className="text-ink-muted">{record.waterOld} →</span>
              {editable ? (
                <InputNumber
                  size="small"
                  aria-label={`Chỉ số nước mới phòng ${record.roomCode}`}
                  min={record.waterOld}
                  value={record.waterNew}
                  onChange={(val) => updateMeter(record.id, 'waterNew', val)}
                  className="w-16 font-mono"
                />
              ) : (
                <span className="font-semibold text-ink-primary">{record.waterNew}</span>
              )}
            </div>
            <div className="text-[11px] text-ink-muted">
              {calc.waterUsage} m³ • <MoneyText amount={calc.waterCostVnd} size="sm" tone="muted" />
            </div>
          </div>
        );
      },
    },
    {
      title: 'Tổng thanh toán',
      key: 'total',
      align: 'right',
      width: 155,
      render: (_, record) => {
        const calc = calculateBillTotals(record);
        return (
          <div className="space-y-0.5">
            <div>
              <MoneyText amount={calc.grandTotalVnd} size="md" tone="brand" />
            </div>
            <div className="text-[11px] text-ink-muted">
              Hạn: <span className="font-mono">{formatDate(record.dueDate)}</span>
            </div>
          </div>
        );
      },
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 145,
      render: (status: BillStatus) => {
        const meta = BILL_STATUS_META[status];
        return <StatusBadge label={meta.label} tone={meta.tone} icon={meta.icon} size="sm" />;
      },
    },
    {
      title: 'Thu tiền',
      key: 'action',
      align: 'right',
      width: 135,
      render: (_, record) =>
        record.status === 'PAID' ? (
          <span className="text-xs font-semibold text-status-success-fg">Hoàn tất</span>
        ) : (
          <Button
            type="primary"
            ghost
            size="small"
            disabled={!canManageOperations}
            icon={<Wallet className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => handleMarkPaid(record)}
          >
            Xác nhận thu
          </Button>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Kỳ thanh toán hàng tháng"
        title="Chốt điện nước & Hóa đơn"
        subtitle="Nhập chỉ số công tơ điện nước mới trực tiếp trên bảng để tự động tính tiền phòng và ghi nhận thanh toán."
        meta={<DataSourceNotice source={result?.source} />}
        actions={
          <>
            <Select
              aria-label="Chọn kỳ hóa đơn"
              value={periodKey}
              onChange={setPeriodKey}
              options={PERIOD_OPTIONS}
              className="w-[185px]"
            />
            {canManageOperations ? (
              <Button
                type="primary"
                icon={<Send className="h-4 w-4" aria-hidden="true" />}
                onClick={handlePublishDrafts}
                disabled={totals.draftCount === 0}
              >
                Phát hành ({totals.draftCount}) hóa đơn nháp
              </Button>
            ) : null}
          </>
        }
      />

      {/* Financial Summary Bar */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="tv-card p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Tổng phát sinh {formatBillingPeriod(month, year)}
          </div>
          <div className="mt-2">
            <MoneyText amount={totals.expected} size="xl" />
          </div>
        </div>
        <div className="tv-card p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Đã thu thực tế
          </div>
          <div className="mt-2">
            <MoneyText amount={totals.collected} size="xl" tone="positive" />
          </div>
        </div>
        <div className="tv-card p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Còn phải thu
          </div>
          <div className="mt-2">
            <MoneyText
              amount={totals.remaining}
              size="xl"
              tone={totals.remaining > 0 ? 'negative' : 'positive'}
            />
          </div>
        </div>
        <div className="tv-card p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Phòng chờ chốt số / chưa thu
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-ink-primary tv-tabular">
              {totals.draftCount}
            </span>
            <span className="text-xs text-ink-muted">
              chờ chốt • {totals.unpaidCount} chưa thanh toán
            </span>
          </div>
        </div>
      </section>

      {/* Editable Utility Meter & Bill Table */}
      {isLoading ? (
        <DataTableSkeleton rows={6} />
      ) : (
        <div className="tv-card overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <Select<BillStatus | 'ALL'>
                aria-label="Lọc trạng thái hóa đơn"
                value={statusFilter}
                onChange={setStatusFilter}
                className="w-48"
                options={[
                  { value: 'ALL', label: 'Tất cả trạng thái' },
                  { value: 'DRAFT', label: 'Chờ chốt số' },
                  { value: 'SENT', label: 'Đã gửi khách' },
                  { value: 'OVERDUE', label: 'Quá hạn thu' },
                  { value: 'PAID', label: 'Đã thanh toán' },
                ]}
              />
              <span className="text-xs text-ink-muted">
                Mẹo: Các dòng ở trạng thái <strong className="text-ink-secondary">Chờ chốt số</strong> cho phép sửa trực tiếp
                chỉ số điện/nước mới.
              </span>
            </div>
            <span className="font-mono text-xs font-semibold text-ink-secondary">
              {filteredBills.length} hóa đơn
            </span>
          </div>

          <div className="tv-table-scroll">
            <Table<MonthlyBillRecord>
              rowKey="id"
              columns={columns}
              dataSource={[...filteredBills]}
              pagination={{ pageSize: 10, hideOnSinglePage: true }}
              locale={{
                emptyText: (
                  <EmptyState
                    icon={ReceiptText}
                    title="Chưa có hóa đơn cho bộ lọc này"
                    description="Chuyển sang trạng thái khác hoặc chọn kỳ hóa đơn trước đó."
                    className="my-4 border-0 bg-transparent py-8"
                  />
                ),
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
