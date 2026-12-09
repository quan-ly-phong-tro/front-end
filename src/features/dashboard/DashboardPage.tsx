import type { ReactNode } from 'react';
import { Button } from 'antd';
import { AlertTriangle } from 'lucide-react';
import { useDashboardSummary } from '@/features/dashboard/hooks';
import type { DashboardBillingPeriod } from '@/features/dashboard/types';
import { EmptyState } from '@/shared/components/EmptyState';
import { PageHeader } from '@/shared/components/PageHeader';
import { DataTableSkeleton, KpiGridSkeleton } from '@/shared/components/SectionSkeleton';
import { useRole } from '@/shared/hooks/useRole';
import { getErrorMessage } from '@/shared/utils/error';
import { formatBillingPeriod } from '@/shared/utils/format';

const integerFormatter = new Intl.NumberFormat('vi-VN');
const currencyFormatter = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

function formatBilledTotal(totalVnd: string): string {
  return currencyFormatter.format(BigInt(totalVnd));
}

function SummaryMetric({ label, value, detail }: {
  readonly label: string;
  readonly value: ReactNode;
  readonly detail?: string;
}) {
  return (
    <article className="tv-card min-w-0 p-5">
      <h2 className="text-sm font-semibold text-ink-secondary">{label}</h2>
      <p className="tv-tabular mt-2 font-mono text-xl font-bold wrap-break-word text-ink-primary">{value}</p>
      {detail ? <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{detail}</p> : null}
    </article>
  );
}

function BillingHistory({ periods }: { readonly periods: readonly DashboardBillingPeriod[] }) {
  const largestTotal = Math.max(1, ...periods.map((period) => Number(period.totalVnd)));

  return (
    <section className="tv-card p-5 sm:p-6" aria-labelledby="billing-history-title">
      <h2 id="billing-history-title" className="text-base font-bold text-ink-primary">
        Hóa đơn 6 tháng gần nhất
      </h2>
      <p className="mt-1 text-sm text-ink-secondary">Tổng tiền hóa đơn đã lập theo kỳ.</p>

      {periods.every((period) => period.billCount === 0) ? (
        <p className="mt-5 border-t border-line pt-4 text-sm text-ink-secondary">
          Chưa có hóa đơn trong 6 tháng gần đây.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-line">
          {periods.map((period) => (
            <li key={`${period.year}-${period.month}`}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-baseline gap-x-4 gap-y-2 py-3">
              <div>
                <p className="tv-tabular font-mono text-sm text-ink-primary">
                  {formatBillingPeriod(period.month, period.year)}
                </p>
                <p className="mt-1 text-xs text-ink-secondary">{integerFormatter.format(period.billCount)} hóa đơn</p>
              </div>
              <span className="tv-tabular text-right font-mono text-sm font-semibold wrap-break-word text-ink-primary">
                {formatBilledTotal(period.totalVnd)}
              </span>
              <div aria-hidden="true" className="col-span-2 h-1.5 overflow-hidden rounded-full bg-brand-soft">
                <div className="h-full rounded-full bg-brand-700 dark:bg-brand-400"
                  style={{ width: `${(Number(period.totalVnd) / largestTotal) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function DashboardPage() {
  const { account } = useRole();
  const { data: summary, isLoading, error, refetch } = useDashboardSummary(account?.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tổng quan nhà trọ"
        subtitle="Số phòng, hợp đồng và hóa đơn thuộc tài khoản của bạn."
      />

      {isLoading ? (
        <div className="space-y-6">
          <KpiGridSkeleton count={4} />
          <DataTableSkeleton rows={4} />
        </div>
      ) : error || !summary ? (
        <EmptyState
          icon={AlertTriangle}
          title="Không thể tải dữ liệu tổng quan"
          description={getErrorMessage(error, 'Chưa nhận được dữ liệu từ API Gateway. Vui lòng thử tải lại.')}
          action={<Button type="primary" onClick={() => void refetch()}>Thử tải lại</Button>}
        />
      ) : (
        <>
          <section aria-label="Chỉ số của chủ trọ" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryMetric label="Tổng số phòng" value={integerFormatter.format(summary.totalRooms)} />
            <SummaryMetric
              label="Phòng có hợp đồng đã bắt đầu"
              value={integerFormatter.format(summary.roomsWithStartedContracts)}
              detail={`${integerFormatter.format(summary.totalRooms - summary.roomsWithStartedContracts)} phòng chưa có hợp đồng đã bắt đầu`}
            />
            <SummaryMetric label="Tổng số hợp đồng" value={integerFormatter.format(summary.totalContracts)} />
            <SummaryMetric
              label="Tiền hóa đơn tháng này"
              value={formatBilledTotal(summary.currentPeriod.totalVnd)}
              detail={`${integerFormatter.format(summary.currentPeriod.billCount)} hóa đơn · ${formatBillingPeriod(summary.currentPeriod.month, summary.currentPeriod.year)}`}
            />
          </section>
          <BillingHistory periods={summary.billingHistory} />
        </>
      )}
    </div>
  );
}
