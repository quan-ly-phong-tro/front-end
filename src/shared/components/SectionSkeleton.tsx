import { Skeleton } from 'antd';
import { cn } from '@/shared/utils/format';

export function KpiGridSkeleton({ count = 4 }: { readonly count?: number }) {
  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      aria-busy="true"
      aria-live="polite"
      aria-label="Đang tải chỉ số tổng quan"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="tv-card flex min-h-[124px] flex-col justify-between p-5"
        >
          <div className="flex items-center justify-between">
            <Skeleton.Input active size="small" style={{ width: 112, height: 16 }} />
            <Skeleton.Avatar active size={36} shape="square" />
          </div>
          <div className="mt-4 space-y-2">
            <Skeleton.Input active size="default" style={{ width: 148, height: 28 }} />
            <Skeleton.Input active size="small" style={{ width: 170, height: 14 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RoomGridSkeleton({ count = 8 }: { readonly count?: number }) {
  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      aria-busy="true"
      aria-live="polite"
      aria-label="Đang tải sơ đồ phòng"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="tv-card min-h-[188px] space-y-3 p-4">
          <div className="flex items-center justify-between">
            <Skeleton.Input active size="small" style={{ width: 72, height: 22 }} />
            <Skeleton.Input active size="small" style={{ width: 88, height: 22 }} />
          </div>
          <Skeleton active paragraph={{ rows: 2 }} title={false} />
          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <Skeleton.Input active size="small" style={{ width: 96, height: 18 }} />
            <Skeleton.Input active size="small" style={{ width: 64, height: 18 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DataTableSkeleton({
  rows = 5,
  className,
}: {
  readonly rows?: number;
  readonly className?: string;
}) {
  return (
    <div
      className={cn('tv-card p-5', className)}
      aria-busy="true"
      aria-live="polite"
      aria-label="Đang tải bảng dữ liệu"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <Skeleton.Input active size="default" style={{ width: 220 }} />
        <Skeleton.Button active size="default" style={{ width: 120 }} />
      </div>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3"
          >
            <Skeleton.Input active size="small" style={{ width: '28%' }} />
            <Skeleton.Input active size="small" style={{ width: '24%' }} />
            <Skeleton.Input active size="small" style={{ width: '18%' }} />
            <Skeleton.Input active size="small" style={{ width: '16%' }} />
          </div>
        ))}
      </div>
    </div>
  );
}
