import { Alert, Button } from 'antd';
import { ReceiptText } from 'lucide-react';
import { useIssuedBills } from '@/features/bills/hooks';
import { EmptyState } from '@/shared/components/EmptyState';
import { MoneyText } from '@/shared/components/MoneyText';
import { PageHeader } from '@/shared/components/PageHeader';
import { KpiGridSkeleton } from '@/shared/components/SectionSkeleton';
import { useRole } from '@/shared/hooks/useRole';
import { getErrorMessage } from '@/shared/utils/error';
import { formatBillingPeriod } from '@/shared/utils/format';

export function TenantBillsPage() {
  const { account } = useRole();
  const bills = useIssuedBills(account?.id);

  return (
    <div className="space-y-5">
      <PageHeader title="Hóa đơn của tôi" />
      {bills.isPending ? (
        <KpiGridSkeleton count={3} />
      ) : bills.isError ? (
        <Alert
          type="error"
          showIcon
          message={getErrorMessage(bills.error)}
          action={<Button size="small" onClick={() => void bills.refetch()}>Thử lại</Button>}
        />
      ) : bills.data.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="Chưa có hóa đơn"
          description="Hóa đơn sẽ xuất hiện tại đây sau khi chủ trọ lập hóa đơn cho hợp đồng của bạn."
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bills.data.map((bill) => {
            const [year, month] = bill.billingMonth.split('-');
            return (
              <li key={bill.id} className="tv-card p-5">
                <h2 className="font-mono text-base font-bold tv-tabular">{formatBillingPeriod(Number(month), Number(year))}</h2>
                <dl className="mt-4 grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 text-sm">
                  <dt className="text-ink-secondary">Điện tiêu thụ</dt>
                  <dd className="text-right font-mono tv-tabular">{bill.electricityUnits} kWh</dd>
                  <dt className="text-ink-secondary">Nước tiêu thụ</dt>
                  <dd className="text-right font-mono tv-tabular">{bill.waterUnits} m³</dd>
                  <dt className="mt-2 font-semibold">Tổng tiền</dt>
                  <dd className="mt-2 text-right"><MoneyText amount={bill.total} tone="brand" /></dd>
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
