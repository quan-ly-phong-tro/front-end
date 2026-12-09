import {
  GOOGLE_LOGIN_ENDPOINT,
  httpClient,
  LOGIN_ENDPOINT,
  LOGOUT_ENDPOINT,
  unwrapApiResponse,
} from '@/shared/api/httpClient';
import type { ApiResponse, UserRole } from '@/shared/api/types';

export interface Account {
  readonly id: string;
  readonly email: string;
  readonly role: UserRole;
}

export interface LoginRequest {
  readonly identity: string;
  readonly password: string;
}

export interface GoogleLoginRequest {
  readonly idToken?: string;
  readonly accessToken?: string;
}

export interface LoginResponse {
  readonly accessToken: string;
  readonly tokenType: string;
  readonly expiresIn: number;
  readonly account: Account;
}

export function login(request: LoginRequest): Promise<LoginResponse> {
  return unwrapApiResponse(
    httpClient.post<ApiResponse<LoginResponse>>(LOGIN_ENDPOINT, request, { withCredentials: true }),
  );
}

export function loginWithGoogle(request: GoogleLoginRequest): Promise<LoginResponse> {
  return unwrapApiResponse(
    httpClient.post<ApiResponse<LoginResponse>>(GOOGLE_LOGIN_ENDPOINT, request, {
      withCredentials: true,
    }),
  );
}

export function logout(): Promise<null> {
  return unwrapApiResponse(
    httpClient.post<ApiResponse<null>>(LOGOUT_ENDPOINT, {}, { withCredentials: true }),
  );
}
