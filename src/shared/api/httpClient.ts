import axios, { type AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse, QueryResultWithSource, UserRole } from '@/shared/api/types';
import { ApiClientError, isApiErrorPayload } from '@/shared/utils/error';

const DEFAULT_API_BASE_URL = '/api';
const ACCESS_TOKEN_KEY = 'troviet_access_token';
const ACTIVE_ROLE_KEY = 'troviet_active_role';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL;
export const IS_MOCK_FALLBACK_ENABLED =
  (import.meta.env.VITE_ENABLE_MOCK_FALLBACK ?? 'true').toLowerCase() !== 'false';

function createCorrelationId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tv-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getStoredRole(): UserRole {
  if (typeof window === 'undefined') {
    return 'LANDLORD';
  }
  const stored = window.localStorage.getItem(ACTIVE_ROLE_KEY);
  if (stored === 'LANDLORD' || stored === 'MANAGER' || stored === 'TENANT') {
    return stored;
  }
  return 'LANDLORD';
}

export function setStoredRole(role: UserRole): void {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(ACTIVE_ROLE_KEY, role);
  }
}

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

httpClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== 'undefined') {
    const token = window.localStorage.getItem(ACCESS_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  config.headers['X-Active-Role'] = getStoredRole();
  config.headers['X-Correlation-Id'] = createCorrelationId();
  return config;
});

httpClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<unknown>) => {
    if (!error.response) {
      return Promise.reject(
        new ApiClientError({
          message: 'Không thể kết nối tới máy chủ API Gateway.',
          status: 0,
          code: 'NETWORK_ERROR',
          isNetworkError: true,
        }),
      );
    }

    const { status, data } = error.response;
    const payload = isApiErrorPayload(data) ? data : undefined;

    const statusFallbackMessage: Record<number, string> = {
      400: 'Dữ liệu gửi lên không hợp lệ.',
      401: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
      403: 'Bạn không có quyền thực hiện thao tác này.',
      404: 'Không tìm thấy dữ liệu yêu cầu.',
      409: 'Dữ liệu đang xung đột với bản ghi hiện có.',
      422: 'Dữ liệu chưa đáp ứng quy tắc nghiệp vụ.',
      500: 'Hệ thống Backend đang gặp sự cố nội bộ.',
      502: 'API Gateway không nhận được phản hồi từ Microservice.',
      503: 'Dịch vụ đang tạm bảo trì hoặc quá tải.',
    };

    return Promise.reject(
      new ApiClientError({
        message: payload?.message || statusFallbackMessage[status] || 'Yêu cầu thất bại.',
        status,
        code: payload?.code || `HTTP_${status}`,
        fieldErrors: payload?.fieldErrors,
        traceId: payload?.traceId,
        isNetworkError: false,
      }),
    );
  },
);

export async function unwrapApiResponse<T>(
  request: Promise<AxiosResponse<ApiResponse<T>>>,
): Promise<T> {
  const response = await request;
  if (!response.data.success) {
    throw new ApiClientError({
      message: response.data.message || 'Thao tác không thành công.',
      status: response.status,
      code: response.data.code || 'API_BUSINESS_ERROR',
      traceId: response.data.traceId,
    });
  }
  return response.data.data;
}

/**
 * Thực thi gọi API thật từ api-gateway; tự động fallback sang dữ liệu mẫu khi
 * Backend chưa khởi chạy và VITE_ENABLE_MOCK_FALLBACK=true.
 */
export async function fetchWithMockFallback<T>(
  request: () => Promise<T>,
  mockFactory: () => T,
): Promise<QueryResultWithSource<T>> {
  try {
    const data = await request();
    return { data, source: 'api' };
  } catch (error: unknown) {
    if (IS_MOCK_FALLBACK_ENABLED && error instanceof ApiClientError && (error.isNetworkError || error.status >= 500 || error.status === 404)) {
      return { data: mockFactory(), source: 'mock' };
    }
    throw error;
  }
}
