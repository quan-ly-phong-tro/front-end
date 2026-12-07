import { App } from 'antd';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { logout, type LoginResponse } from '@/shared/api/auth';
import { refreshAccessSession } from '@/shared/api/httpClient';
import { readSession, SESSION_CHANGED_EVENT, storeSession } from '@/shared/api/session';
import { RoleContext } from '@/shared/hooks/useRole';
import { getErrorMessage } from '@/shared/utils/error';

const SESSION_CHANNEL = 'troviet-browser-session';

export function RoleProvider({ children }: { readonly children: ReactNode }) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const channel = useRef<BroadcastChannel | null>(null);
  const [session, setSession] = useState(readSession);
  const [isChecking, setChecking] = useState(!readSession());
  const [sessionError, setSessionError] = useState<Error | null>(null);
  const signingOut = useRef(false);

  const restoreSession = useCallback(async () => {
    setChecking(true);
    setSessionError(null);
    try {
      await refreshAccessSession();
    } catch (error: unknown) {
      setSessionError(error instanceof Error ? error : new Error('Không thể khôi phục phiên đăng nhập.'));
    } finally {
      setChecking(false);
    }
  }, []);

  const endSession = useCallback(() => {
    if (signingOut.current) return;
    signingOut.current = true;

    void logout().then(() => {
      storeSession(null);
      setSessionError(null);
      channel.current?.postMessage('logout');
    }).catch((error: unknown) => {
      void message.error(getErrorMessage(error, 'Không thể đăng xuất. Vui lòng thử lại.'));
    }).finally(() => {
      signingOut.current = false;
    });
  }, [message]);

  const startSession = useCallback((response: LoginResponse) => {
    storeSession(response);
    setSessionError(null);
    channel.current?.postMessage('login');
  }, []);

  useEffect(() => {
    let accountId = readSession()?.account.id;
    const syncAccessSession = () => {
      const next = readSession();
      if (accountId !== next?.account.id) queryClient.clear();
      accountId = next?.account.id;
      setSession(next);
    };

    const syncBrowserSession = (event: MessageEvent<unknown>) => {
      if (event.data !== 'login' && event.data !== 'logout') return;
      storeSession(null);
      if (event.data === 'login') {
        void restoreSession();
      } else {
        setSessionError(null);
        setChecking(false);
      }
    };

    window.addEventListener(SESSION_CHANGED_EVENT, syncAccessSession);
    if (typeof BroadcastChannel !== 'undefined') {
      const browserChannel = new BroadcastChannel(SESSION_CHANNEL);
      browserChannel.addEventListener('message', syncBrowserSession);
      channel.current = browserChannel;
    }

    // Remove the access token used by previously deployed versions.
    try {
      window.sessionStorage.removeItem('troviet_session');
    } catch {
      // Session restoration does not require access to browser storage.
    }
    if (!readSession()) void restoreSession();

    return () => {
      window.removeEventListener(SESSION_CHANGED_EVENT, syncAccessSession);
      channel.current?.close();
      channel.current = null;
    };
  }, [queryClient, restoreSession]);

  const account = session?.account ?? null;
  return (
    <RoleContext.Provider value={{
      account,
      isChecking,
      sessionError,
      canManageOperations: account?.role === 'LANDLORD',
      startSession,
      endSession,
      retrySession: () => { void restoreSession(); },
    }}>
      {children}
    </RoleContext.Provider>
  );
}
