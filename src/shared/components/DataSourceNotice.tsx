import { Database, Radio } from 'lucide-react';
import { StatusBadge } from '@/shared/components/StatusBadge';

interface DataSourceNoticeProps {
  readonly source?: 'api' | 'mock';
}

export function DataSourceNotice({ source }: DataSourceNoticeProps) {
  if (!source) {
    return null;
  }

  if (source === 'api') {
    return (
      <StatusBadge
        label="Trực tuyến API Gateway"
        tone="success"
        icon={Radio}
        size="sm"
      />
    );
  }

  return (
    <StatusBadge
      label="Dữ liệu mẫu (chờ API Gateway)"
      tone="info"
      icon={Database}
      size="sm"
    />
  );
}
