export type UserRole = 'LANDLORD' | 'TENANT' | 'ADMIN';

export interface ApiResponse<T> {
  readonly success: boolean;
  readonly code: string;
  readonly message: string;
  readonly data: T;
  readonly timestamp: string;
  readonly traceId?: string;
}

export interface PaginatedResponse<T> {
  readonly items: readonly T[];
  readonly page: number;
  readonly pageSize: number;
  readonly totalItems: number;
  readonly totalPages: number;
}

export interface ApiErrorPayload {
  readonly code?: string;
  readonly message?: string;
  readonly fieldErrors?: Readonly<Record<string, string>>;
  readonly traceId?: string;
}

export interface QueryResultWithSource<T> {
  readonly data: T;
  readonly source: 'api' | 'mock';
}
