import type { ApiErrorPayload } from '@/shared/api/types';

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: Readonly<Record<string, string>>;
  readonly traceId?: string;
  readonly isNetworkError: boolean;

  constructor(params: {
    message: string;
    status: number;
    code: string;
    fieldErrors?: Readonly<Record<string, string>>;
    traceId?: string;
    isNetworkError?: boolean;
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.status = params.status;
    this.code = params.code;
    this.fieldErrors = params.fieldErrors;
    this.traceId = params.traceId;
    this.isNetworkError = params.isNetworkError ?? false;
  }
}

export function isApiErrorPayload(value: unknown): value is ApiErrorPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.message === 'string' ||
    typeof record.code === 'string' ||
    typeof record.fieldErrors === 'object'
  );
}

export function getErrorMessage(
  error: unknown,
  fallback = 'Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.',
): string {
  if (error instanceof ApiClientError) {
    if (error.isNetworkError) {
      return 'Không thể kết nối tới API Gateway. Vui lòng kiểm tra trạng thái dịch vụ Backend.';
    }
    return error.message || fallback;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
