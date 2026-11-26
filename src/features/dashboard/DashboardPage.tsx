import { useState } from 'react';
import { Button, Progress, Select, Tooltip } from 'antd';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CircleDollarSign,
  Clock3,
  DoorOpen,
  ReceiptText,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router';
import { useDashboardSummary } from '@/features/dashboard/hooks';
import { DataSourceNotice } from '@/shared/components/DataSourceNotice';
import { EmptyState } from '@/shared/components/EmptyState';
import { MoneyText } from '@/shared/components/MoneyText';
import { PageHeader } from '@/shared/components/PageHeader';
import { DataTableSkeleton, KpiGridSkeleton } from '@/shared/components/SectionSkeleton';
import { StatusBadge } from '@/shared/components/StatusBadge';
import { formatBillingPeriod, formatDate, formatPercent, formatVnd } from '@/shared/utils/format';

const HOUSE_FILTER_OPTIONS = [
  { value: 'ALL', label: 'Tất cả 3 khu trọ' },
  { value: 'house-an-phu', label: 'Khu trọ An Phú Residence' },
  { value: 'house-binh-thanh', label: 'Nhà trọ Xanh Bình Thạnh' },
  { value: 'house-go-vap', label: 'Khu căn hộ mini Gò Vấp' },
];

export function DashboardPage() {
  const [selectedHouseId, setSelectedHouseId] = useState<string>('ALL');
  const { data: result, isLoading, isError, refetch } = useDashboardSummary(selectedHouseId);

  const summary = result?.data;
  const maxTrendValue = summary
    ? Math.max(...summary.revenueTrend.map((point) => point.expectedVnd), 1)
    : 1;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Trung tâm điều hành"
        title="Tổng quan nhà trọ"
        subtitle="Theo dõi tỷ lệ lấp đầy phòng, tiến độ thu tiền kỳ hiện tại và cảnh báo đăng ký tạm trú."
        meta={<DataSourceNotice source={result?.source} />}
        actions={
          <>
            <Select
              aria-label="Lọc theo khu trọ"
              value={selectedHouseId}
              onChange={setSelectedHouseId}
              options={HOUSE_FILTER_OPTIONS}
              className="w-[220px]"
            />
            <Link to="/bills">
              <Button
                type="primary"
                icon={<ReceiptText className="h-4 w-4" aria-hidden="true" />}
              >
                Chốt điện nước kỳ này
              </Button>
            </Link>
          </>
        }
      />

      {isLoading ? (
        <div className="space-y-6">
          <KpiGridSkeleton count={4} />
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <DataTableSkeleton rows={4} className="xl:col-span-7" />
            <DataTableSkeleton rows={4} className="xl:col-span-5" />
          </div>
        </div>
      ) : isError || !summary ? (
        <EmptyState
          icon={AlertTriangle}
          title="Không thể tải dữ liệu tổng quan"
          description="Đã xảy ra lỗi khi đồng bộ chỉ số từ API Gateway. Vui lòng thử tải lại."
          action={
            <Button type="primary" onClick={() => void refetch()}>
              Thử tải lại
            </Button>
          }
        />
      ) : (
        <>
          {/* KPI Grid */}
          <section
            aria-label="Chỉ số vận hành chính"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <article className="tv-card flex flex-col justify-between p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="m-0 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Tỷ lệ lấp đầy
                  </p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-mono text-2xl font-bold tracking-tight text-slate-900 tv-tabular">
                      {formatPercent(summary.occupancyRate)}
                    </span>
                    <span className="text-xs font-semibold text-emerald-700">
                      {summary.occupiedRooms}/{summary.totalRooms} phòng
                    </span>
                  </div>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-teal-200/70">
                  <DoorOpen className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                <span>Trống: {summary.vacantRooms} phòng</span>
                <span>Bảo trì: {summary.maintenanceRooms} phòng</span>
              </div>
            </article>

            <article className="tv-card flex flex-col justify-between p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="m-0 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Doanh thu {formatBillingPeriod(summary.billingMonth, summary.billingYear)}
                  </p>
                  <div className="mt-2">
                    <MoneyText
                      amount={summary.collectedRevenueVnd}
                      size="xl"
                      tone="brand"
                    />
                  </div>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
                  <CircleDollarSign className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                <span>Dự kiến kỳ này</span>
                <MoneyText amount={summary.expectedRevenueVnd} size="sm" tone="muted" />
              </div>
            </article>

            <article className="tv-card flex flex-col justify-between p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="m-0 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Công nợ chưa thu
                  </p>
                  <div className="mt-2">
                    <MoneyText
                      amount={summary.unpaidAmountVnd}
                      size="xl"
                      tone={summary.unpaidAmountVnd > 0 ? 'negative' : 'positive'}
                    />
                  </div>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200/70">
                  <Clock3 className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-600">{summary.unpaidBillCount} hóa đơn chờ thu</span>
                <Link
                  to="/bills"
                  className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-800"
                >
                  Thu ngay
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>

            <article className="tv-card flex flex-col justify-between p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="m-0 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Cảnh báo tạm trú CT01
                  </p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-mono text-2xl font-bold tracking-tight text-slate-900 tv-tabular">
                      {summary.pendingResidenceCount}
                    </span>
                    <span className="text-xs font-semibold text-amber-700">
                      hồ sơ cần xử lý
                    </span>
                  </div>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700 ring-1 ring-red-200/70">
                  <ShieldAlert className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-600">Theo quy định Luật Cư trú</span>
                <Link
                  to="/contracts"
                  className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-800"
                >
                  Kiểm tra
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          </section>

          {/* Main Bento Section */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Revenue Trend + Property Breakdown */}
            <div className="space-y-6 xl:col-span-7">
              <div className="tv-card p-5">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="m-0 text-base font-bold text-slate-900">
                      Doanh thu 6 tháng gần nhất
                    </h2>
                    <p className="m-0 mt-0.5 text-xs text-slate-500">
                      So sánh doanh thu dự kiến (cột nền) và thực thu (cột xanh ngọc)
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-slate-200" aria-hidden="true" />
                      Dự kiến
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-teal-700" aria-hidden="true" />
                      Thực thu
                    </span>
                  </div>
                </div>

                <div className="grid h-52 grid-cols-6 items-end gap-3 border-b border-slate-100 pb-3 pt-4 sm:gap-5">
                  {summary.revenueTrend.map((point) => {
                    const expectedHeight = Math.max(
                      Math.round((point.expectedVnd / maxTrendValue) * 100),
                      12,
                    );
                    const collectedHeight = Math.max(
                      Math.round((point.collectedVnd / maxTrendValue) * 100),
                      8,
                    );
                    return (
                      <Tooltip
                        key={point.monthLabel}
                        title={
                          <div className="space-y-0.5 text-xs">
                            <div className="font-semibold">{point.monthLabel}/2026</div>
                            <div>Dự kiến: {formatVnd(point.expectedVnd)}</div>
                            <div>Thực thu: {formatVnd(point.collectedVnd)}</div>
                          </div>
                        }
                      >
                        <div className="group flex h-full cursor-pointer flex-col items-center justify-end gap-2">
                          <div className="relative flex h-40 w-full max-w-[44px] items-end justify-center">
                            <div
                              className="w-full rounded-t-lg bg-slate-200/85 transition-colors group-hover:bg-slate-300/80"
                              style={{ height: `${expectedHeight}%` }}
                            />
                            <div
                              className="absolute bottom-0 w-3/4 rounded-t-md bg-teal-700 transition-colors group-hover:bg-teal-600"
                              style={{ height: `${collectedHeight}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs font-semibold text-slate-600">
                            {point.monthLabel}
                          </span>
                        </div>
                      </Tooltip>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                    <TrendingUp className="h-4 w-4" aria-hidden="true" />
                    Tỷ lệ thu đúng hạn bình quân 6 tháng đạt 96,4%
                  </span>
                  <span className="font-mono text-slate-500">Đơn vị: VNĐ</span>
                </div>
              </div>

              <div className="tv-card p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="m-0 text-base font-bold text-slate-900">
                    Hiệu suất theo khu trọ
                  </h2>
                  <Link
                    to="/rooms"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
                  >
                    Xem sơ đồ phòng
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="divide-y divide-slate-100">
                  {summary.propertyBreakdown.map((property) => {
                    const rate = Math.round(
                      (property.occupiedRooms / Math.max(property.totalRooms, 1)) * 100,
                    );
                    return (
                      <div
                        key={property.houseId}
                        className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                            <Building2 className="h-4 w-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-slate-900">
                              {property.houseName}
                            </div>
                            <div className="truncate text-xs text-slate-500">
                              {property.district}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-5 sm:w-[270px] sm:justify-end">
                          <div className="w-28">
                            <div className="mb-1 flex justify-between text-[11px] font-medium text-slate-600">
                              <span>
                                {property.occupiedRooms}/{property.totalRooms} phòng
                              </span>
                              <span className="font-mono">{rate}%</span>
                            </div>
                            <Progress
                              percent={rate}
                              showInfo={false}
                              size="small"
                              strokeColor="#0F766E"
                              trailColor="#E2E8F0"
                            />
                          </div>
                          <div className="text-right">
                            <MoneyText
                              amount={property.monthlyRevenueVnd}
                              compact
                              size="md"
                            />
                            <div className="text-[11px] text-slate-500">/ tháng</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Temporary Residence & Compliance Alerts */}
            <div className="tv-card flex flex-col p-5 xl:col-span-5">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h2 className="m-0 text-base font-bold text-slate-900">
                    Cảnh báo tạm trú & pháp lý
                  </h2>
                  <p className="m-0 mt-0.5 text-xs text-slate-500">
                    Ưu tiên xử lý để tránh phạt hành chính về khai báo cư trú
                  </p>
                </div>
                <StatusBadge
                  label={`${summary.residenceAlerts.length} cảnh báo`}
                  tone={summary.residenceAlerts.length > 0 ? 'warning' : 'success'}
                  size="sm"
                />
              </div>

              {summary.residenceAlerts.length === 0 ? (
                <EmptyState
                  icon={ShieldAlert}
                  title="Tất cả hồ sơ tạm trú đều hợp lệ"
                  description="Không có khách thuê nào quá hạn khai báo CT01 hoặc thiếu giấy tờ CCCD."
                  className="flex-1"
                />
              ) : (
                <div className="flex-1 space-y-3">
                  {summary.residenceAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 transition-colors hover:border-teal-300 hover:bg-teal-50/30"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-teal-800">
                              {alert.roomCode}
                            </span>
                            <span className="text-sm font-bold text-slate-900">
                              {alert.tenantName}
                            </span>
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {alert.houseName}
                          </div>
                        </div>
                        <StatusBadge
                          label={alert.severity === 'HIGH' ? 'Khẩn cấp' : 'Sắp đến hạn'}
                          tone={alert.severity === 'HIGH' ? 'danger' : 'warning'}
                          size="sm"
                        />
                      </div>

                      <p className="mt-2.5 mb-0 text-xs font-medium text-slate-700">
                        {alert.issueLabel}
                      </p>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-xs">
                        <span className="text-slate-500">
                          Hạn xử lý:{' '}
                          <span className="font-mono font-semibold text-slate-800">
                            {formatDate(alert.deadlineDate)}
                          </span>
                        </span>
                        <Link
                          to="/contracts"
                          className="font-semibold text-teal-700 hover:text-teal-800"
                        >
                          Cập nhật hồ sơ →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
