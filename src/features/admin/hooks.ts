import { useQuery } from '@tanstack/react-query';
import { fetchAdminSummary } from '@/features/admin/api';

export const adminKeys = {
  all: ['admin'] as const,
  summary: () => [...adminKeys.all, 'summary'] as const,
};

export function useAdminSummary() {
  return useQuery({
    queryKey: adminKeys.summary(),
    queryFn: ({ signal }) => fetchAdminSummary(signal),
  });
}
