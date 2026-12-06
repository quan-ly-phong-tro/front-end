import type { DashboardSummary } from '@/features/dashboard/types';
import { httpClient, unwrapApiResponse } from '@/shared/api/httpClient';
import type { ApiResponse } from '@/shared/api/types';

export function fetchDashboardSummary(signal: AbortSignal): Promise<DashboardSummary> {
  return unwrapApiResponse(
    httpClient.get<ApiResponse<DashboardSummary>>('/v1/dashboard/summary', { signal }),
  );
}
