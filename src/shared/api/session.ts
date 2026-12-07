import type { Account, LoginResponse } from '@/shared/api/auth';

export const SESSION_CHANGED_EVENT = 'troviet:session-changed';

export interface AccessSession {
  readonly accessToken: string;
  readonly expiresAt: number;
  readonly account: Account;
}

let session: AccessSession | null = null;
let version = 0;

export function readSession(): AccessSession | null {
  return session;
}

export function readSessionVersion(): number {
  return version;
}

export function storeSession(response: LoginResponse | null): AccessSession | null {
  version += 1;
  session = response ? {
    accessToken: response.accessToken,
    expiresAt: Date.now() + response.expiresIn * 1000,
    account: response.account,
  } : null;
  window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
  return session;
}
