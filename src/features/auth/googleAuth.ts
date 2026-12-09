const GOOGLE_GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

interface GoogleTokenResponse {
  readonly access_token?: string;
  readonly error?: string;
  readonly error_description?: string;
}

interface GoogleTokenClient {
  readonly requestAccessToken: (overrideConfig?: { readonly prompt?: string }) => void;
}

interface GoogleOAuth2Api {
  readonly initTokenClient: (config: {
    readonly client_id: string;
    readonly scope: string;
    readonly callback: (response: GoogleTokenResponse) => void;
    readonly error_callback?: (error: { readonly type?: string }) => void;
  }) => GoogleTokenClient;
}

interface GoogleGlobal {
  readonly accounts?: {
    readonly oauth2?: GoogleOAuth2Api;
  };
}

declare global {
  interface Window {
    readonly google?: GoogleGlobal;
  }
}

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || '';
export const GOOGLE_AUTH_URL = import.meta.env.VITE_GOOGLE_AUTH_URL?.trim() || '';

let gsiLoadPromise: Promise<void> | null = null;

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Trình duyệt không hỗ trợ đăng nhập bằng Gmail.'));
  }
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve();
  }
  if (gsiLoadPromise) {
    return gsiLoadPromise;
  }

  gsiLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GOOGLE_GSI_SCRIPT_SRC}"]`,
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Không thể tải thư viện xác thực Google.')),
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.src = GOOGLE_GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gsiLoadPromise = null;
      reject(new Error('Không thể kết nối tới máy chủ xác thực Google.'));
    };
    document.head.appendChild(script);
  });

  return gsiLoadPromise;
}

export function buildGoogleOAuthRedirectUrl(): string {
  const url = new URL(GOOGLE_AUTH_URL, window.location.origin);
  url.searchParams.set('redirect_uri', `${window.location.origin}/login`);
  return url.toString();
}

export async function requestGoogleAccessToken(clientId: string): Promise<string> {
  await loadGoogleIdentityScript();
  const oauth2 = window.google?.accounts?.oauth2;
  if (!oauth2) {
    throw new Error('Không thể khởi tạo cửa sổ đăng nhập Google.');
  }

  return new Promise<string>((resolve, reject) => {
    const client = oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      callback: (response) => {
        if (response.error) {
          reject(new Error(response.error_description || 'Đăng nhập bằng Gmail không thành công.'));
          return;
        }
        if (!response.access_token) {
          reject(new Error('Không nhận được mã xác thực từ Google.'));
          return;
        }
        resolve(response.access_token);
      },
      error_callback: (err) => {
        if (err.type === 'popup_closed') {
          reject(new Error('Bạn đã đóng cửa sổ đăng nhập Gmail.'));
          return;
        }
        reject(new Error('Trình duyệt đang chặn cửa sổ bật lên đăng nhập Gmail.'));
      },
    });

    client.requestAccessToken({ prompt: 'select_account' });
  });
}
