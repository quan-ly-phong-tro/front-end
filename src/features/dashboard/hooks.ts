import { useQuery } from '@tanstack/react-query';
import { fetchDashboardSummary } from '@/features/dashboard/api';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: (houseId: string) => [...dashboardKeys.all, 'summary', houseId] as const,
};

export function useDashboardSummary(houseId: string) {
  return useQuery({
    queryKey: dashboardKeys.summary(houseId),
    queryFn: () => fetchDashboardSummary(houseId),
  });
}
