const SESSION_KEY = 'troviet_session';

export const SESSION_EXPIRED_EVENT = 'troviet:session-expired';

export interface AccessSession {
  readonly accessToken: string;
  readonly expiresAt: number;
}

export function readSession(): AccessSession | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) {
      return null;
    }
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null || !('accessToken' in value) || !('expiresAt' in value)) {
      return null;
    }
    const { accessToken, expiresAt } = value;
    return typeof accessToken === 'string' && accessToken.length > 0 &&
      typeof expiresAt === 'number' && Number.isFinite(expiresAt) && expiresAt > Date.now()
      ? { accessToken, expiresAt }
      : null;
  } catch {
    return null;
  }
}

export function storeSession(session: AccessSession | null): void {
  if (session) {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    window.sessionStorage.removeItem(SESSION_KEY);
  }
}
