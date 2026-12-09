import axios, { type AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse, QueryResultWithSource } from '@/shared/api/types';
import type { LoginResponse } from '@/shared/api/auth';
import { readSession, readSessionVersion, storeSession, type AccessSession } from '@/shared/api/session';
import { ApiClientError, isApiErrorPayload } from '@/shared/utils/error';

const DEFAULT_API_BASE_URL = '/api';
export const LOGIN_ENDPOINT = '/v1/auth/login';
export const GOOGLE_LOGIN_ENDPOINT = '/v1/auth/google';
export const REFRESH_ENDPOINT = '/v1/auth/refresh';
export const LOGOUT_ENDPOINT = '/v1/auth/logout';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL;
export const IS_MOCK_FALLBACK_ENABLED =
  (import.meta.env.VITE_ENABLE_MOCK_FALLBACK ?? 'true').toLowerCase() !== 'false';

type AuthenticatedRequest = InternalAxiosRequestConfig & {
  troVietAccountId?: string;
  troVietRetried?: boolean;
};

let pendingRefresh: { readonly version: number; readonly promise: Promise<AccessSession | null> } | null = null;

function isSessionEndpoint(url?: string): boolean {
  return (
    url === LOGIN_ENDPOINT ||
    url === GOOGLE_LOGIN_ENDPOINT ||
    url === REFRESH_ENDPOINT ||
    url === LOGOUT_ENDPOINT
  );
}

function invalidSession(): ApiClientError {
  return new ApiClientError({
    message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    status: 401,
    code: 'INVALID_REFRESH_TOKEN',
  });
}

function createRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tv-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export function refreshAccessSession(): Promise<AccessSession | null> {
  const startedAt = readSessionVersion();
  if (pendingRefresh?.version === startedAt) return pendingRefresh.promise;

  const request = unwrapApiResponse(
    httpClient.post<ApiResponse<LoginResponse>>(REFRESH_ENDPOINT, {}, { withCredentials: true }),
  ).then((response) => (
    startedAt === readSessionVersion() ? storeSession(response) : readSession()
  )).catch((error: unknown) => {
    if (startedAt !== readSessionVersion()) return readSession();
    if (error instanceof ApiClientError && error.status === 401) return storeSession(null);
    throw error;
  }).finally(() => {
    if (pendingRefresh?.promise === request) pendingRefresh = null;
  });
  pendingRefresh = { version: startedAt, promise: request };
  return request;
}

httpClient.interceptors.request.use(async (config: AuthenticatedRequest) => {
  config.headers['X-Request-Id'] = createRequestId();
  if (isSessionEndpoint(config.url)) return config;

  const previous = readSession();
  const expectedAccountId = config.troVietAccountId ?? previous?.account.id;
  const current = previous && previous.expiresAt <= Date.now() ? await refreshAccessSession() : previous;
  if (expectedAccountId && current?.account.id !== expectedAccountId) throw invalidSession();
  if (current) {
    config.troVietAccountId = current.account.id;
    config.headers.Authorization = `Bearer ${current.accessToken}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError<unknown> | ApiClientError) => {
    if (error instanceof ApiClientError) throw error;
    if (!error.response) {
      throw new ApiClientError({
        message: 'Không thể kết nối tới máy chủ API Gateway.',
        status: 0,
        code: 'NETWORK_ERROR',
        isNetworkError: true,
      });
    }

    const { status, data } = error.response;
    const request: AuthenticatedRequest | undefined = error.config;
    const current = readSession();
    if (status === 401 && request?.troVietAccountId && current?.account.id === request.troVietAccountId
        && !isSessionEndpoint(request.url)) {
      const usedCurrentToken = request.headers.get('Authorization') === `Bearer ${current.accessToken}`;
      if (!request.troVietRetried) {
        const refreshed = usedCurrentToken ? await refreshAccessSession() : readSession();
        if (refreshed?.account.id === request.troVietAccountId) {
          request.troVietRetried = true;
          return httpClient.request(request);
        }
        throw invalidSession();
      }
      if (usedCurrentToken) storeSession(null);
    }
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
