import { httpClient, LOGIN_ENDPOINT, unwrapApiResponse } from '@/shared/api/httpClient';
import type { ApiResponse, UserRole } from '@/shared/api/types';

export interface Account {
  readonly id: string;
  readonly email: string;
  readonly role: UserRole;
}

export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}

export interface LoginResponse {
  readonly accessToken: string;
  readonly tokenType: string;
  readonly expiresIn: number;
  readonly account: Account;
}

export function login(request: LoginRequest): Promise<LoginResponse> {
  return unwrapApiResponse(httpClient.post<ApiResponse<LoginResponse>>(LOGIN_ENDPOINT, request));
}

export function getCurrentAccount(signal: AbortSignal): Promise<Account> {
  return unwrapApiResponse(httpClient.get<ApiResponse<Account>>('/v1/auth/me', { signal }));
}
