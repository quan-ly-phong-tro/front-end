import { Button } from 'antd';
import { Compass } from 'lucide-react';
import { Link } from 'react-router';
import { EmptyState } from '@/shared/components/EmptyState';
import { DataTableSkeleton, KpiGridSkeleton } from '@/shared/components/SectionSkeleton';

export function RouteFallback() {
  return (
    <div className="space-y-5">
      <KpiGridSkeleton count={4} />
      <DataTableSkeleton rows={5} />
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="py-12">
      <EmptyState
        icon={Compass}
        title="Không tìm thấy trang yêu cầu"
        description="Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi trong hệ thống TrọViệt."
        action={
          <Link to="/">
            <Button type="primary">Quay về Tổng quan</Button>
          </Link>
        }
      />
    </div>
  );
}
