import { useQuery } from '@tanstack/react-query';
import { fetchDashboardSummary } from '@/features/dashboard/api';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: (accountId?: string) => [...dashboardKeys.all, 'summary', accountId] as const,
};

export function useDashboardSummary(accountId?: string) {
  return useQuery({
    queryKey: dashboardKeys.summary(accountId),
    queryFn: ({ signal }) => fetchDashboardSummary(signal),
    enabled: Boolean(accountId),
  });
}
