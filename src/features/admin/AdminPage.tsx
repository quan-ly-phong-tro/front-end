import { Alert, Button } from 'antd';
import { useAdminSummary } from '@/features/admin/hooks';
import { PageHeader } from '@/shared/components/PageHeader';
import { KpiGridSkeleton } from '@/shared/components/SectionSkeleton';
import { getErrorMessage } from '@/shared/utils/error';

const numberFormat = new Intl.NumberFormat('vi-VN');

export function AdminPage() {
  const summary = useAdminSummary();

  return (
    <div className="space-y-5">
      <PageHeader title="Tổng quan quản trị" subtitle="Số tài khoản theo vai trò trên TrọViệt." />
      {summary.isPending ? (
        <KpiGridSkeleton count={3} />
      ) : summary.isError ? (
        <Alert
          type="error"
          showIcon
          message={getErrorMessage(summary.error)}
          action={<Button size="small" onClick={() => void summary.refetch()}>Thử lại</Button>}
        />
      ) : (
        <dl className="grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Quản trị viên', count: summary.data.administrators },
            { label: 'Chủ trọ', count: summary.data.landlords },
            { label: 'Người tìm trọ / khách thuê', count: summary.data.tenants },
          ].map(({ label, count }) => (
            <div key={label} className="tv-card p-5">
              <dt className="text-sm font-semibold text-ink-secondary">{label}</dt>
              <dd className="mt-2 font-mono text-2xl font-bold tv-tabular">{numberFormat.format(count)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
