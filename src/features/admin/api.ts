import { httpClient, unwrapApiResponse } from '@/shared/api/httpClient';
import type { ApiResponse } from '@/shared/api/types';

export interface AdminSummary {
  readonly administrators: number;
  readonly landlords: number;
  readonly tenants: number;
}

export function fetchAdminSummary(signal: AbortSignal): Promise<AdminSummary> {
  return unwrapApiResponse(httpClient.get<ApiResponse<AdminSummary>>('/v1/admin/summary', { signal }));
}
